import type { Metadata } from "next";

import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Repo Intelligence",
  description:
    "Automated repo scoring: cyclomatic complexity, coupling, cohesion, maintainability. Live architecture and stats from the engine.",
  path: "/repo-intelligence",
  openGraph: {
    title: "Repo Intelligence - DevAtlas",
    description:
      "Real-time scoring and architecture insights for your repositories.",
  },
});

export default function RepoIntelligenceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
