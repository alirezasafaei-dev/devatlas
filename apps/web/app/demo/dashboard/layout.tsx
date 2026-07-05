import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Dashboard",
  description:
    "Real-time DevAtlas demo dashboard: activity, stats, tech radar, and engine metrics. Explore live project intelligence.",
};

export default function DemoDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
