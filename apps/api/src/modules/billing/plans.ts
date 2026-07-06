export type PlanCode = "free" | "starter" | "pro" | "enterprise";

export interface PlanConfig {
  code: PlanCode;
  name: string;
  priceMonthlyToman: number;
  projectLimit: number;
  monthlyAuditLimit: number;
  pdfExport: boolean;
  scheduledAudits: boolean;
  engineAccess: boolean;
  aiAccess: boolean;
  apiAccess: boolean;
  upgradeCta: string;
}

export const PLANS: Record<PlanCode, PlanConfig> = {
  free: {
    code: "free",
    name: "Free",
    priceMonthlyToman: 0,
    projectLimit: 1,
    monthlyAuditLimit: 3,
    pdfExport: false,
    scheduledAudits: false,
    engineAccess: false,
    aiAccess: false,
    apiAccess: false,
    upgradeCta: "Upgrade to Starter",
  },
  starter: {
    code: "starter",
    name: "Starter",
    priceMonthlyToman: 290000,
    projectLimit: 3,
    monthlyAuditLimit: 20,
    pdfExport: true,
    scheduledAudits: false,
    engineAccess: true,
    aiAccess: false,
    apiAccess: true,
    upgradeCta: "Upgrade to Pro",
  },
  pro: {
    code: "pro",
    name: "Pro",
    priceMonthlyToman: 990000,
    projectLimit: 10,
    monthlyAuditLimit: 100,
    pdfExport: true,
    scheduledAudits: true,
    engineAccess: true,
    aiAccess: true,
    apiAccess: true,
    upgradeCta: "Upgrade to Enterprise",
  },
  enterprise: {
    code: "enterprise",
    name: "Enterprise",
    priceMonthlyToman: 2990000,
    projectLimit: 50,
    monthlyAuditLimit: 500,
    pdfExport: true,
    scheduledAudits: true,
    engineAccess: true,
    aiAccess: true,
    apiAccess: true,
    upgradeCta: "Contact us",
  },
};

export const DEFAULT_PLAN = PLANS.free;

export function getPlan(code: string): PlanConfig {
  return PLANS[code as PlanCode] ?? DEFAULT_PLAN;
}

export function isPaidPlan(code: string): boolean {
  return code !== "free" && code in PLANS;
}

export function formatPriceToman(price: number): string {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
}
