import type { Metadata } from "next";

import { buildPageMetadata } from "../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Impact Analysis",
  description:
    "Identify high-risk files and change propagation with DevAtlas impact analysis. See coupling, risk scores, and affected modules in real time.",
  path: "/impact",
  openGraph: {
    title: "Impact Analysis - DevAtlas",
    description:
      "See which files are affected by every change with dependency propagation and risk scoring.",
  },
});

export default function ImpactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
