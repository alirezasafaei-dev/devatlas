import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { EngineService } from "../../engine/engine.service";
import { DashboardService } from "../dashboard.service";

function mockConfigService(): ConfigService {
  return new ConfigService({ ENGINE_ROOT_DIR: "", ENGINE_SOURCE_DIRS: "" });
}

describe("DashboardService", () => {
  it("returns dashboard data with null score when engine is not ready", () => {
    const engine = new EngineService(mockConfigService());
    const service = new DashboardService(engine);

    const result = service.getDashboardData();

    expect(result.stats).toBeDefined();
    expect(result.stats.activeRepos).toBe(0);
    expect(result.score).toBeNull();
    expect(result.weeklyActivity).toHaveLength(7);
    expect(result.recentActivity.length).toBeGreaterThanOrEqual(2);
    expect(result.techRadar).toHaveLength(4);
    result.techRadar.forEach((item) => {
      expect(item.name).toBeTruthy();
      expect(["Adopt", "Trial", "Assess"]).toContain(item.status);
    });
  });
});
