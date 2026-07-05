"use client";

import { Card, Skeleton } from "@devatlas/ui";
import { useCallback, useEffect, useRef, useState } from "react";

import { DashboardShell } from "../../features/dashboard";
import { engineClient } from "../../lib/api-client";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 4000;

interface ScoreData {
  overall: number;
  complexity: number;
  coupling: number;
  cohesion: number;
  maintainability: number;
  details: Array<{
    path: string;
    complexity: {
      cyclomaticComplexity: number;
      cognitiveComplexity: number;
      lineCount: number;
      nestingDepth: number;
    };
    coupling: number;
    cohesion: number;
    maintainability: number;
  }>;
}

interface StatsData {
  totalFiles: number;
  totalNodes: number;
  totalEdges: number;
  lastIndexed: string | null;
  totalRuns: number;
}

function ScoreMeter({ label, value }: { label: string; value: number }) {
  const color =
    value >= 80 ? "bg-green-500" : value >= 50 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-bold">{Math.round(value)}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-muted">
        <div
          className={`h-2 rounded-full transition-all ${color}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function RepoIntelligencePage(): React.JSX.Element {
  const [score, setScore] = useState<ScoreData | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const retryCount = useRef(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [scoreRes, statsRes] = await Promise.all([
        engineClient.getScore(),
        engineClient.getStats(),
      ]);
      setScore(scoreRes.data);
      setStats(statsRes.data);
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
          "Engine data unavailable. Start the API server with `pnpm dev:api` to see live data.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const topFiles = score?.details
    ? [...score.details]
        .sort(
          (a, b) =>
            b.complexity.cyclomaticComplexity -
            a.complexity.cyclomaticComplexity,
        )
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
          <h2 className="text-2xl font-bold tracking-tight">
            Repo Intelligence
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Automated complexity, coupling, and maintainability analysis for
            your entire codebase.
          </p>
        </div>

        {/* Overview Scores */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="mt-2 h-4 w-12" />
                  <Skeleton className="mt-3 h-2 w-full" />
                </Card>
              ))
            : score && (
                <>
                  <Card className="p-4">
                    <ScoreMeter label="Overall" value={score.overall} />
                  </Card>
                  <Card className="p-4">
                    <ScoreMeter label="Complexity" value={score.complexity} />
                  </Card>
                  <Card className="p-4">
                    <ScoreMeter label="Coupling" value={score.coupling} />
                  </Card>
                  <Card className="p-4">
                    <ScoreMeter label="Cohesion" value={score.cohesion} />
                  </Card>
                  <Card className="p-4">
                    <ScoreMeter
                      label="Maintainability"
                      value={score.maintainability}
                    />
                  </Card>
                </>
              )}
        </div>

        {/* Graph Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="p-5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="mt-3 h-7 w-12" />
                </Card>
              ))
            : stats && (
                <>
                  <Card className="p-5">
                    <p className="text-sm text-muted-foreground">Total Files</p>
                    <p className="mt-1 text-2xl font-bold">
                      {stats.totalFiles.toLocaleString()}
                    </p>
                  </Card>
                  <Card className="p-5">
                    <p className="text-sm text-muted-foreground">Nodes</p>
                    <p className="mt-1 text-2xl font-bold">
                      {stats.totalNodes.toLocaleString()}
                    </p>
                  </Card>
                  <Card className="p-5">
                    <p className="text-sm text-muted-foreground">Edges</p>
                    <p className="mt-1 text-2xl font-bold">
                      {stats.totalEdges.toLocaleString()}
                    </p>
                  </Card>
                  <Card className="p-5">
                    <p className="text-sm text-muted-foreground">
                      Analysis Runs
                    </p>
                    <p className="mt-1 text-2xl font-bold">
                      {stats.totalRuns.toLocaleString()}
                    </p>
                  </Card>
                </>
              )}
        </div>

        {/* Hot Files Table */}
        <div>
          <h3 className="text-lg font-semibold">Most Complex Files</h3>
          <p className="text-sm text-muted-foreground">
            Files with the highest cyclomatic complexity scores.
          </p>
          {loading ? (
            <div className="mt-4 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : topFiles.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">File</th>
                    <th className="pb-2 pr-4 font-medium">Cyclomatic</th>
                    <th className="pb-2 pr-4 font-medium">Cognitive</th>
                    <th className="pb-2 pr-4 font-medium">Lines</th>
                    <th className="pb-2 pr-4 font-medium">Coupling</th>
                    <th className="pb-2 font-medium">Maintainability</th>
                  </tr>
                </thead>
                <tbody>
                  {topFiles.map((f) => (
                    <tr key={f.path} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-mono text-xs">{f.path}</td>
                      <td className="py-2 pr-4">
                        {f.complexity.cyclomaticComplexity}
                      </td>
                      <td className="py-2 pr-4">
                        {f.complexity.cognitiveComplexity}
                      </td>
                      <td className="py-2 pr-4">{f.complexity.lineCount}</td>
                      <td className="py-2 pr-4">{f.coupling.toFixed(1)}</td>
                      <td className="py-2">{f.maintainability.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No analysis data yet. Run an analysis to see file-level metrics.
            </p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
