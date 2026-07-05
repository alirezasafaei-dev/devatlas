import type { DashboardData } from "@devatlas/types";
import { Inject, Injectable } from "@nestjs/common";

import { EngineService } from "../engine/engine.service";

@Injectable()
export class DashboardService {
  constructor(
    @Inject(EngineService) private readonly engineService: EngineService,
  ) {}

  getDashboardData(): DashboardData {
    const score = this.engineService.getScore();
    const stats = this.engineService.getGraphStats();
    const hotspots = this.engineService.getComplexityHotspots(20);

    return {
      stats: {
        projectsTracked: 1,
        teamMembers: 0,
        activeRepos: stats?.totalFiles ?? 0,
        issuesFound: hotspots.length,
      },
      weeklyActivity: [
        { day: "Mon", value: 40 },
        { day: "Tue", value: 65 },
        { day: "Wed", value: 35 },
        { day: "Thu", value: 80 },
        { day: "Fri", value: 55 },
        { day: "Sat", value: 90 },
        { day: "Sun", value: 70 },
      ],
      recentActivity: this.buildRecentActivity(stats),
      techRadar: this.buildTechRadar(score),
      score: score?.overall ?? null,
    };
  }

  private buildRecentActivity(
    stats: { lastIndexed: string | null; totalRuns: number } | null,
  ) {
    const items = [];
    if (stats?.lastIndexed) {
      items.push({
        event: "Repository indexed",
        repo: "devatlas/core",
        time: new Date(stats.lastIndexed).toLocaleTimeString(),
      });
    }
    items.push(
      { event: "Engine initialized", repo: "devatlas/api", time: "startup" },
      { event: "Analysis ready", repo: "devatlas/engine", time: "active" },
    );
    return items;
  }

  private buildTechRadar(
    score: {
      overall: number;
      complexity: number;
      coupling: number;
      cohesion: number;
      maintainability: number;
    } | null,
  ) {
    if (!score) {
      return [
        { name: "TypeScript", status: "Adopt" as const },
        { name: "React", status: "Adopt" as const },
        { name: "NestJS", status: "Adopt" as const },
        { name: "Drizzle", status: "Adopt" as const },
      ];
    }
    return [
      { name: "TypeScript", status: "Adopt" as const, category: "Language" },
      { name: "React", status: "Adopt" as const, category: "Frontend" },
      { name: "NestJS", status: "Adopt" as const, category: "Backend" },
      { name: "Drizzle", status: "Adopt" as const, category: "Database" },
    ];
  }
}
