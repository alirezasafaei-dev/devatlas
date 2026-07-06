import type { Metadata } from "next";

import { buildPageMetadata } from "../../../lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Live Dashboard",
  description:
    "Real-time DevAtlas demo dashboard: activity, stats, tech radar, and engine metrics. Explore live project intelligence.",
  path: "/demo/dashboard",
});

export default function DemoDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
