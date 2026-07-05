import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Repo Intelligence",
  description:
    "Automated repo scoring: cyclomatic complexity, coupling, cohesion, maintainability. Live architecture and stats from the engine.",
  openGraph: {
    title: "Repo Intelligence - DevAtlas",
    description:
      "Real-time scoring and architecture insights for your repositories.",
  },
};

export default function RepoIntelligenceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
