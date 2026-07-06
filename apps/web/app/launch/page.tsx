import { Badge, Card, Container } from "@devatlas/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Launch",
  description:
    "DevAtlas public launch: repo intelligence, impact analysis, architecture maps, AI insights, and demo. See what's shipped and the roadmap ahead.",
  path: "/launch",
  openGraph: {
    title: "DevAtlas Launch",
    description:
      "Repo intelligence, impact analysis, live architecture maps, and AI-powered developer tools — now available.",
  },
});

const milestones = [
  {
    date: "July 2026",
    title: "Public Launch",
    desc: "DevAtlas is live. Repo intelligence, impact analysis, architecture maps, and AI-powered insights — available for every team.",
    items: [
      "Repo intelligence scoring (complexity, coupling, cohesion, maintainability)",
      "Impact analysis with dependency propagation chains",
      "Live architecture maps and dependency graphs",
      "AI-powered code search and summaries",
      "Demo dashboard with real-time metrics",
    ],
    current: true,
  },
  {
    date: "Q3 2026",
    title: "Team Features",
    desc: "Multi-repo support, team analytics, and collaboration tools.",
    items: [
      "Multi-repository dashboards",
      "Team-level analytics and trends",
      "Shared impact reports",
      "Slack and GitHub integrations",
    ],
    current: false,
  },
  {
    date: "Q4 2026",
    title: "Enterprise",
    desc: "SSO, role-based access control, on-premise deployment, and custom scoring models.",
    items: [
      "SSO / SAML / SCIM",
      "RBAC and audit logging",
      "On-premise deployment option",
      "Custom scoring and linting rules",
    ],
    current: false,
  },
];

export default function LaunchPage(): React.JSX.Element {
  return (
    <AppPageShell>
      <Container className="py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-4 text-xs">
            Launch
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            DevAtlas is here.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            After months of building, we&apos;re excited to share DevAtlas with
            the developer community. Here&apos;s what we&apos;ve launched today
            and what&apos;s coming next.
          </p>
        </div>

        {/* What's New */}
        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight">
            What shipped today
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Repo Intelligence",
                desc: "Automated scoring for complexity, coupling, cohesion, and maintainability across your repositories.",
                href: "/repo-intelligence",
              },
              {
                title: "Impact Analysis",
                desc: "See which files are affected by every change, with propagation chains and risk scoring.",
                href: "/impact",
              },
              {
                title: "Live Architecture Maps",
                desc: "Auto-generated dependency graphs and module topology visualization.",
                href: "/demo/dashboard",
              },
              {
                title: "AI Search & Summaries",
                desc: "Semantic code search and AI-generated summaries for guides, tools, and code.",
                href: "/search",
              },
            ].map((item) => (
              <Link key={item.title} href={item.href}>
                <Card className="p-5 transition-shadow hover:shadow-md">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.desc}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Roadmap */}
        <div className="mx-auto mt-20 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight">Roadmap</h2>
          <div className="mt-6 space-y-8">
            {milestones.map((m) => (
              <div key={m.title} className="relative pl-8">
                {m.current && (
                  <span className="absolute left-0 top-1 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-foreground" />
                  </span>
                )}
                {!m.current && (
                  <span className="absolute left-0 top-1 h-3 w-3 rounded-full border-2 border-muted-foreground bg-background" />
                )}
                <div>
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-lg font-semibold">{m.title}</h3>
                    <Badge
                      variant={m.current ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {m.current ? "Now" : m.date}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
                  <ul className="mt-3 space-y-1.5">
                    {m.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="mt-0.5 text-foreground">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mx-auto mt-20 max-w-xl text-center">
          <h2 className="text-2xl font-bold tracking-tight">Try it now</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            No sign-up required. Launch the demo and see DevAtlas in action.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/demo"
              className="inline-flex items-center rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Launch Demo
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </Container>
    </AppPageShell>
  );
}
