import { Badge, Card, Container } from "@devatlas/ui";
import type { Metadata } from "next";
import Link from "next/link";

import { AppPageShell } from "../../components/layout/app-page-shell";
import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Demo",
  description:
    "Interactive live demo of DevAtlas: repo intelligence dashboard, impact analysis, smart search, and architecture visualizations. No sign-up required.",
  path: "/demo",
  openGraph: {
    title: "DevAtlas Demo",
    description:
      "Explore live repo intelligence, impact maps, and AI features.",
  },
});

const demoFeatures = [
  {
    title: "Live Dashboard",
    desc: "Real-time stats, activity charts, and tech radar visualization.",
    href: "/demo/dashboard",
    icon: "◉",
  },
  {
    title: "Repo Intelligence",
    desc: "Complexity, coupling, and maintainability scoring for your repos.",
    href: "/repo-intelligence",
    icon: "◇",
  },
  {
    title: "Impact Analysis",
    desc: "See which files break before you merge.",
    href: "/impact",
    icon: "◈",
  },
  {
    title: "Smart Search",
    desc: "Full-text search with semantic ranking across guides and tools.",
    href: "/search",
    icon: "○",
  },
];

export default function DemoPage(): React.JSX.Element {
  return (
    <AppPageShell>
      <Container className="py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="secondary" className="mb-4 text-xs">
            Interactive Demo
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            See DevAtlas in Action
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Explore a live sandbox environment showcasing DevAtlas&apos;s core
            capabilities — from AI-powered developer analytics to real-time
            project insights. No sign-up required.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/demo/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
                />
              </svg>
              Launch Dashboard
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              View Pricing
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-5xl gap-6 sm:grid-cols-2">
          {demoFeatures.map((feature) => (
            <Link key={feature.title} href={feature.href}>
              <Card className="p-6 transition-shadow hover:shadow-md">
                <span className="text-2xl">{feature.icon}</span>
                <h3 className="mt-3 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {feature.desc}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </Container>
    </AppPageShell>
  );
}
