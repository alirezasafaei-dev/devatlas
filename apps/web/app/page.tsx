import { Badge, Container } from "@devatlas/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { AppPageShell } from "../components/layout/app-page-shell";
import { buildPageMetadata } from "../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "DevAtlas - Developer Knowledge Platform",
  description:
    "Repo intelligence platform: automatic scoring, impact analysis, architecture maps, and AI insights. Now launched — know your codebase, ship with confidence.",
  path: "/",
  openGraph: {
    title: "DevAtlas",
    description:
      "Automatically map, measure, and monitor every repository. Public launch live with demo and pricing.",
  },
});

const features = [
  {
    title: "Repo Intelligence",
    desc: "Automatic complexity, coupling, and maintainability scoring for every repository in your organization.",
    icon: "◇",
  },
  {
    title: "Live Architecture Maps",
    desc: "Real-time dependency graphs and microservice topology auto-generated from your codebase.",
    icon: "◎",
  },
  {
    title: "Impact Analysis",
    desc: "See exactly which files and services will break before you merge. No more surprise regressions.",
    icon: "◈",
  },
  {
    title: "AI-Powered Insights",
    desc: "Semantic code search, automated summaries, and intelligent recommendations tailored to your stack.",
    icon: "○",
  },
];

const stats = [
  { label: "Repos Analyzed", value: "12,400+" },
  { label: "Issues Detected", value: "89K+" },
  { label: "Teams Onboarded", value: "3,200+" },
  { label: "Avg Score Gain", value: "34%" },
];

export default function HomePage(): React.JSX.Element {
  return (
    <AppPageShell>
      {/* Hero */}
      <section>
        <Container className="py-20 text-center">
          <Badge variant="secondary" className="mb-4 text-xs">
            Repo Intelligence Platform
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Know your codebase.
            <br />
            Ship with confidence.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            DevAtlas automatically maps, measures, and monitors every repository
            in your organization — so you can find risks before they find
            production.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/demo"
              className="inline-flex items-center rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Try Live Demo
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              View Pricing
            </Link>
          </div>
        </Container>
      </section>

      {/* Social Proof */}
      <section className="border-t bg-muted/30">
        <Container className="py-16">
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 text-center sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold tracking-tight">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Features */}
      <section>
        <Container className="py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Everything your team needs to ship better software
            </h2>
            <p className="mt-2 text-muted-foreground">
              From architecture visualization to AI recommendations — DevAtlas
              is the control panel for your entire development lifecycle.
            </p>
          </div>
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-2">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <span className="text-2xl">{f.icon}</span>
                <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Early Access / CTA */}
      <section className="border-t bg-muted/30">
        <Container className="py-20 text-center">
          <Badge variant="secondary" className="mb-4 text-xs">
            Early Access
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight">
            Ready to see your codebase differently?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
            Launch the demo to explore a live dashboard with real DevAtlas
            features — no sign-up required.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/demo"
              className="inline-flex items-center rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Launch Demo
            </Link>
            <Link
              href="/repo-intelligence"
              className="inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              See Repo Intelligence
            </Link>
          </div>
        </Container>
      </section>
    </AppPageShell>
  );
}
