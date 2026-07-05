"use client";

import type { DashboardData } from "@devatlas/api-client";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  ActivityChart,
  DashboardShell,
  RecentActivity,
  StatsCards,
  TechRadar,
} from "../../../features/dashboard";
import { dashboardClient } from "../../../lib/api-client";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 4000;

export default function DemoDashboardPage(): React.JSX.Element {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const retryCount = useRef(0);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await dashboardClient.getDashboard();
      setData(res.data);
      retryCount.current = 0;
    } catch {
      if (retryCount.current < MAX_RETRIES) {
        retryCount.current++;
        setError(
          `Connecting to API... (attempt ${retryCount.current}/${MAX_RETRIES})`,
        );
        setTimeout(fetchDashboard, RETRY_DELAY_MS);
      } else {
        setError(
          "Dashboard data unavailable. Start the API server with `pnpm dev:api` to see live data.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = data?.stats
    ? [
        { label: "Projects Tracked", value: data.stats.projectsTracked },
        { label: "Team Members", value: data.stats.teamMembers },
        { label: "Active Repos", value: data.stats.activeRepos },
        { label: "Issues Found", value: data.stats.issuesFound },
      ]
    : [];

  return (
    <DashboardShell score={data?.score} loading={loading} error={error}>
      <StatsCards items={stats} loading={loading} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ActivityChart data={data?.weeklyActivity ?? []} loading={loading} />
        <RecentActivity items={data?.recentActivity ?? []} loading={loading} />
      </div>
      <TechRadar items={data?.techRadar ?? []} loading={loading} />
    </DashboardShell>
  );
}
