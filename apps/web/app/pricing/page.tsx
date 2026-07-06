import { Badge, Card, Container } from "@devatlas/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Pricing",
  description:
    "Simple, transparent pricing for DevAtlas. Free Hobby tier, Pro at $29/mo, and custom Enterprise plans.",
  path: "/pricing",
  openGraph: {
    title: "DevAtlas Pricing",
    description: "Start free. Scale with your team. No hidden fees.",
  },
});

const tiers = [
  {
    name: "Hobby",
    monthly: "$0",
    desc: "For solo developers exploring DevAtlas.",
    features: [
      "1 repository",
      "Basic repo scoring",
      "7-day history",
      "Community support",
    ],
    cta: "Get Started",
    href: "/demo",
    featured: false,
  },
  {
    name: "Pro",
    monthly: "$29",
    desc: "For small teams shipping production code.",
    features: [
      "Up to 10 repositories",
      "Advanced scoring & impact analysis",
      "90-day history",
      "Architecture maps",
      "Slack / email support",
    ],
    cta: "Start Free Trial",
    href: "/demo",
    featured: true,
  },
  {
    name: "Enterprise",
    monthly: "Custom",
    desc: "For organizations at scale.",
    features: [
      "Unlimited repositories",
      "Custom scoring models",
      "Unlimited history",
      "SSO / SAML / SCIM",
      "On-premise option",
      "Dedicated support",
      "Custom integrations",
    ],
    cta: "Contact Sales",
    href: "mailto:sales@devatlas.dev",
    featured: false,
  },
];

export default function PricingPage(): React.JSX.Element {
  return (
    <AppPageShell>
      <Container className="py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-4 text-xs">
            Pricing
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Start for free. Scale as your team grows. No hidden fees, no
            surprises.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`relative flex flex-col p-6 ${
                tier.featured ? "border-foreground ring-1 ring-foreground" : ""
              }`}
            >
              {tier.featured && (
                <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs">
                  Most Popular
                </Badge>
              )}
              <h2 className="text-xl font-bold">{tier.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{tier.desc}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold">{tier.monthly}</span>
                {tier.monthly !== "Custom" && (
                  <span className="text-sm text-muted-foreground">/mo</span>
                )}
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 text-foreground">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={tier.href}
                className={`mt-8 inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors ${
                  tier.featured
                    ? "bg-foreground text-background hover:opacity-90"
                    : "border border-border text-foreground hover:bg-muted"
                }`}
              >
                {tier.cta}
              </Link>
            </Card>
          ))}
        </div>

        <div className="mx-auto mt-16 max-w-xl text-center">
          <p className="text-sm text-muted-foreground">
            All plans include a 14-day free trial. No credit card required.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Need a custom plan?{" "}
            <Link
              href="mailto:sales@devatlas.dev"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Contact us
            </Link>
            .
          </p>
        </div>
      </Container>
    </AppPageShell>
  );
}
