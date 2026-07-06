import {
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { and, eq } from "drizzle-orm";
import type { Request, Response } from "express";

import type { DrizzleService } from "../database/drizzle.service";
import { members, organizations } from "../../db/schema";

import type { BillingService } from "./billing.service";
import { getPlan, PLANS } from "./plans";

@Controller("billing")
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly drizzle: DrizzleService,
  ) {}

  @Get("plans")
  async listPlans() {
    return Object.values(PLANS).map((p) => ({
      code: p.code,
      name: p.name,
      priceMonthlyToman: p.priceMonthlyToman,
      projectLimit: p.projectLimit,
      monthlyAuditLimit: p.monthlyAuditLimit,
      pdfExport: p.pdfExport,
      scheduledAudits: p.scheduledAudits,
      engineAccess: p.engineAccess,
      aiAccess: p.aiAccess,
      apiAccess: p.apiAccess,
    }));
  }

  @Get("plans/:code")
  async getPlan(@Param("code") code: string) {
    return getPlan(code);
  }

  @Post("checkout")
  @UseGuards(AuthGuard("jwt"))
  async createCheckout(
    @Req() req: Request,
    @Query("org") orgSlug: string,
    @Query("plan") planCode: string,
    @Query("provider") provider?: string,
  ) {
    const org = await this.resolveOrg(req, orgSlug);
    return this.billingService.createCheckout(org.id, planCode, provider);
  }

  @Get("callback")
  @HttpCode(HttpStatus.OK)
  async handleCallback(
    @Query("provider") provider: string,
    @Query("callbackRef") callbackRef: string,
    @Query() query: Record<string, string>,
    @Res() res: Response,
  ) {
    const result = await this.billingService.handleCallback(
      provider,
      callbackRef,
      query,
    );
    const clientUrl = process.env["CLIENT_URL"] ?? "http://localhost:3000";
    const redirectUrl =
      result.status === "PAID"
        ? `${clientUrl}/billing?success=true`
        : `${clientUrl}/billing?success=false`;
    return res.redirect(redirectUrl);
  }

  @Post("cancel")
  @UseGuards(AuthGuard("jwt"))
  @HttpCode(HttpStatus.OK)
  async cancelSubscription(@Req() req: Request, @Query("org") orgSlug: string) {
    const org = await this.resolveOrg(req, orgSlug);
    return this.billingService.cancelSubscription(org.id);
  }

  @Get("invoices")
  @UseGuards(AuthGuard("jwt"))
  async getInvoices(@Req() req: Request, @Query("org") orgSlug: string) {
    const org = await this.resolveOrg(req, orgSlug);
    return this.billingService.getInvoices(org.id);
  }

  @Get("subscription")
  @UseGuards(AuthGuard("jwt"))
  async getSubscription(@Req() req: Request, @Query("org") orgSlug: string) {
    const org = await this.resolveOrg(req, orgSlug);
    return this.billingService.getSubscriptionPlan(org.id);
  }

  @Get("usage/:type")
  @UseGuards(AuthGuard("jwt"))
  async getUsage(
    @Req() req: Request,
    @Param("type") type: string,
    @Query("org") orgSlug: string,
  ) {
    const org = await this.resolveOrg(req, orgSlug);
    return {
      type,
      used: await this.billingService.getMonthlyUsage(org.id, type),
    };
  }

  private async resolveOrg(req: Request, slug: string) {
    const userId = (req.user as { sub: string }).sub;

    const [org] = await this.drizzle.db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, slug))
      .limit(1);

    if (!org) throw new NotFoundException("Organization not found");

    const [member] = await this.drizzle.db
      .select()
      .from(members)
      .where(
        and(eq(members.organizationId, org.id), eq(members.userId, userId)),
      )
      .limit(1);

    if (!member)
      throw new ForbiddenException("Not a member of this organization");

    return org;
  }
}
