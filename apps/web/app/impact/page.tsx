"use client";

import { Card, Skeleton } from "@devatlas/ui";
import { useCallback, useEffect, useRef, useState } from "react";

import { DashboardShell } from "../../features/dashboard";
import { engineClient } from "../../lib/api-client";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 4000;

interface ScoreData {
  overall: number;
  details: Array<{
    path: string;
    complexity: {
      cyclomaticComplexity: number;
    };
    coupling: number;
  }>;
}

export default function ImpactPage(): React.JSX.Element {
  const [score, setScore] = useState<ScoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const retryCount = useRef(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const scoreRes = await engineClient.getScore();
      setScore(scoreRes.data);
      retryCount.current = 0;
    } catch {
      if (retryCount.current < MAX_RETRIES) {
        retryCount.current++;
        setError(
          `Connecting to engine... (attempt ${retryCount.current}/${MAX_RETRIES})`,
        );
        setTimeout(fetchData, RETRY_DELAY_MS);
      } else {
        setError(
          "Impact data unavailable. Start the API server with `pnpm dev:api` to see live data.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const highCouplingFiles = score?.details
    ? [...score.details]
        .filter((f) => f.coupling > 0.5)
        .sort((a, b) => b.coupling - a.coupling)
        .slice(0, 10)
    : [];

  return (
    <DashboardShell
      score={score?.overall ?? null}
      loading={loading}
      error={error}
    >
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Impact Analysis</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Identify which files and modules are most affected by changes — and
            where a single edit can ripple across your entire codebase.
          </p>
        </div>

        {/* Risk Overview */}
        <div className="grid gap-4 sm:grid-cols-3">
          {loading ? (
            <>
              <Card className="p-5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="mt-3 h-7 w-12" />
              </Card>
              <Card className="p-5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="mt-3 h-7 w-12" />
              </Card>
              <Card className="p-5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="mt-3 h-7 w-12" />
              </Card>
            </>
          ) : (
            <>
              <Card className="p-5">
                <p className="text-sm text-muted-foreground">High-Risk Files</p>
                <p className="mt-1 text-2xl font-bold">
                  {highCouplingFiles.length}
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-sm text-muted-foreground">
                  Total Files Analyzed
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {score?.details?.length ?? 0}
                </p>
              </Card>
              <Card className="p-5">
                <p className="text-sm text-muted-foreground">
                  Avg Coupling Score
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {score?.details?.length
                    ? (
                        score.details.reduce((a, b) => a + b.coupling, 0) /
                        score.details.length
                      ).toFixed(2)
                    : "—"}
                </p>
              </Card>
            </>
          )}
        </div>

        {/* Impact Table */}
        <div>
          <h3 className="text-lg font-semibold">High-Impact Files</h3>
          <p className="text-sm text-muted-foreground">
            Files with coupling above 0.5 — changes here may affect many
            dependents.
          </p>
          {loading ? (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : highCouplingFiles.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">File</th>
                    <th className="pb-2 pr-4 font-medium">Coupling</th>
                    <th className="pb-2 pr-4 font-medium">Complexity</th>
                    <th className="pb-2 font-medium">Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {highCouplingFiles.map((f) => {
                    const riskLevel =
                      f.coupling > 0.8
                        ? "Critical"
                        : f.coupling > 0.65
                          ? "High"
                          : "Moderate";
                    const riskColor =
                      riskLevel === "Critical"
                        ? "text-red-500"
                        : riskLevel === "High"
                          ? "text-yellow-500"
                          : "text-yellow-400";
                    return (
                      <tr key={f.path} className="border-b last:border-0">
                        <td className="py-2 pr-4 font-mono text-xs">
                          {f.path}
                        </td>
                        <td className="py-2 pr-4">{f.coupling.toFixed(2)}</td>
                        <td className="py-2 pr-4">
                          {f.complexity.cyclomaticComplexity}
                        </td>
                        <td className={`py-2 font-medium ${riskColor}`}>
                          {riskLevel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="mt-4 p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No high-impact files detected. Run an analysis to see impact
                data.
              </p>
            </Card>
          )}
        </div>

        {/* Action Items */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold">Recommended Actions</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              Files with coupling &gt; 0.8 should be refactored to reduce
              dependency on internal implementation details.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              High-complexity files are candidates for splitting into smaller
              modules with single responsibilities.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              Add integration tests for high-risk files before making changes to
              ensure regressions are caught early.
            </li>
          </ul>
        </Card>
      </div>
    </DashboardShell>
  );
}
