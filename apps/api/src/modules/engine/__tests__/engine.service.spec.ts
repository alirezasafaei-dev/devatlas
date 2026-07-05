import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { EngineService } from "../engine.service";

function mockConfigService(): ConfigService {
  return new ConfigService({ ENGINE_ROOT_DIR: "", ENGINE_SOURCE_DIRS: "" });
}

describe("EngineService", () => {
  it("starts in noop mode when engine init fails", async () => {
    const service = new EngineService(mockConfigService());
    expect(service.isReady()).toBe(false);
    expect(service.getScore()).toBeNull();
    expect(service.getGraphStats()).toBeNull();
    expect(service.getImpact("any")).toBeNull();
    expect(service.searchCode("test")).toEqual([]);
    expect(service.getComplexityHotspots()).toEqual([]);
    expect(service.getCouplingHotspots()).toEqual([]);
  });
});
