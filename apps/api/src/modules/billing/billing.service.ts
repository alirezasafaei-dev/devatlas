import { Injectable, NotFoundException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { eq, and, gte, sql } from "drizzle-orm";
import { randomBytes } from "node:crypto";

import type { DrizzleService } from "../database/drizzle.service";
import { invoices, plans, subscriptions, usageLedger } from "../../db/schema";
import { getPlan, type PlanConfig, DEFAULT_PLAN, PLANS } from "./plans";
import type { PaymentGateway } from "./payment-gateway";
import { type PaymentProvider } from "./payment-gateway";

@Injectable()
export class BillingService {
  constructor(
    private readonly drizzle: DrizzleService,
    private readonly gateway: PaymentGateway,
    private readonly configService: ConfigService,
  ) {}

  async seedPlans() {
    const existing = await this.drizzle.db.select().from(plans).limit(1);
    if (existing.length > 0) return;

    for (const plan of Object.values(PLANS)) {
      await this.drizzle.db.insert(plans).values({
        code: plan.code,
        name: plan.name,
        priceMonthlyToman: plan.priceMonthlyToman,
        projectLimit: plan.projectLimit,
        monthlyAuditLimit: plan.monthlyAuditLimit,
        pdfExport: plan.pdfExport,
        scheduledAudits: plan.scheduledAudits,
        engineAccess: plan.engineAccess,
        aiAccess: plan.aiAccess,
        apiAccess: plan.apiAccess,
      });
    }
  }

  async getPlanByCode(code: string) {
    const [plan] = await this.drizzle.db
      .select()
      .from(plans)
      .where(eq(plans.code, code))
      .limit(1);
    return plan ?? null;
  }

  async getActiveSubscription(organizationId: string) {
    return this.drizzle.db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.organizationId, organizationId),
          eq(subscriptions.status, "ACTIVE"),
          gte(subscriptions.currentPeriodEnd, new Date()),
        ),
      )
      .limit(1)
      .then((rows) => rows[0] ?? null);
  }

  async getSubscriptionPlan(organizationId: string): Promise<PlanConfig> {
    const sub = await this.getActiveSubscription(organizationId);
    if (!sub) return DEFAULT_PLAN;

    const [plan] = await this.drizzle.db
      .select()
      .from(plans)
      .where(eq(plans.id, sub.planId))
      .limit(1);

    return plan ? getPlan(plan.code) : DEFAULT_PLAN;
  }

  async createCheckout(
    organizationId: string,
    planCode: string,
    provider?: string,
  ) {
    const plan = await this.getPlanByCode(planCode);
    if (!plan) throw new NotFoundException("Plan not found");

    const resolvedProvider: PaymentProvider = provider
      ? (provider.toUpperCase() as PaymentProvider)
      : this.gateway.getDefaultProvider();

    const callbackRef = randomBytes(16).toString("hex");

    const [invoice] = await this.drizzle.db
      .insert(invoices)
      .values({
        organizationId,
        planId: plan.id,
        amountToman: plan.priceMonthlyToman,
        provider: resolvedProvider,
        callbackRef,
        status: "PENDING",
      })
      .returning();

    const result = await this.gateway.createCheckout({
      provider: resolvedProvider,
      orderId: invoice.id,
      callbackRef,
      amountToman: plan.priceMonthlyToman,
    });

    return result;
  }

  async handleCallback(
    provider: string,
    callbackRef: string,
    query: Record<string, string>,
  ) {
    const [invoice] = await this.drizzle.db
      .select()
      .from(invoices)
      .where(eq(invoices.callbackRef, callbackRef))
      .limit(1);

    if (!invoice) throw new NotFoundException("Invoice not found");
    if (invoice.status !== "PENDING") return { status: invoice.status };

    const resolvedProvider = provider.toUpperCase() as PaymentProvider;
    const authority = query.Authority || query.track_id || query.refId || "";

    const result = await this.gateway.verifyCheckout({
      provider: resolvedProvider,
      providerRef: authority || invoice.id,
      amountToman: invoice.amountToman,
      callbackStatus: query.Status,
    });

    if (result.paid) {
      await this.drizzle.db
        .update(invoices)
        .set({
          status: "PAID",
          providerRef: result.providerRef,
          paidAt: new Date(),
        })
        .where(eq(invoices.id, invoice.id));

      await this.activateSubscription(
        invoice.organizationId,
        invoice.planId,
        invoice.id,
      );
    } else {
      await this.drizzle.db
        .update(invoices)
        .set({ status: "FAILED" })
        .where(eq(invoices.id, invoice.id));
    }

    return { status: result.paid ? "PAID" : "FAILED" };
  }

  private async activateSubscription(
    organizationId: string,
    planId: string,
    invoiceId: string,
  ) {
    const existing = await this.getActiveSubscription(organizationId);

    if (existing) {
      await this.drizzle.db
        .update(subscriptions)
        .set({ status: "CANCELED", canceledAt: new Date() })
        .where(eq(subscriptions.id, existing.id));
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const [sub] = await this.drizzle.db
      .insert(subscriptions)
      .values({
        organizationId,
        planId,
        status: "ACTIVE",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      })
      .returning();

    await this.drizzle.db
      .update(invoices)
      .set({ subscriptionId: sub.id })
      .where(eq(invoices.id, invoiceId));
  }

  async cancelSubscription(organizationId: string) {
    const sub = await this.getActiveSubscription(organizationId);
    if (!sub) return null;

    await this.drizzle.db
      .update(subscriptions)
      .set({ status: "CANCELED", canceledAt: new Date() })
      .where(eq(subscriptions.id, sub.id));

    return { message: "Subscription canceled" };
  }

  async getInvoices(organizationId: string, limit = 20) {
    return this.drizzle.db
      .select()
      .from(invoices)
      .where(eq(invoices.organizationId, organizationId))
      .orderBy(sql`${invoices.createdAt} DESC`)
      .limit(limit);
  }

  async recordUsage(
    organizationId: string,
    type: string,
    quantity = 1,
    metadata?: Record<string, unknown>,
  ) {
    await this.drizzle.db.insert(usageLedger).values({
      organizationId,
      type,
      quantity,
      metadata: metadata ?? null,
    });
  }

  async getMonthlyUsage(organizationId: string, type: string) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const result = await this.drizzle.db
      .select({ total: sql<number>`COALESCE(SUM(${usageLedger.quantity}), 0)` })
      .from(usageLedger)
      .where(
        and(
          eq(usageLedger.organizationId, organizationId),
          eq(usageLedger.type, type),
          gte(usageLedger.createdAt, monthStart),
        ),
      )
      .limit(1);

    return result[0]?.total ?? 0;
  }
}
