import type { DevAtlasScore, GraphStats, ImpactResult } from "@devatlas/types";
import { Controller, Get, Inject, Param, Query } from "@nestjs/common";

import { EngineService } from "./engine.service";

@Controller("engine")
export class EngineController {
  constructor(
    @Inject(EngineService) private readonly engineService: EngineService,
  ) {}

  @Get("score")
  getScore(): { data: DevAtlasScore | null } {
    return { data: this.engineService.getScore() };
  }

  @Get("stats")
  getStats(): { data: GraphStats | null } {
    return { data: this.engineService.getGraphStats() };
  }

  @Get("impact/:nodeId")
  getImpact(@Param("nodeId") nodeId: string): { data: ImpactResult | null } {
    return { data: this.engineService.getImpact(nodeId) };
  }

  @Get("search")
  search(
    @Query("q") query: string,
    @Query("topK") topK?: string,
  ): { data: unknown } {
    return {
      data: this.engineService.searchCode(query, topK ? Number(topK) : 10),
    };
  }

  @Get("hotspots/complexity")
  getComplexityHotspots(@Query("threshold") threshold?: string): {
    data: unknown;
  } {
    return {
      data: this.engineService.getComplexityHotspots(
        threshold ? Number(threshold) : 20,
      ),
    };
  }

  @Get("hotspots/coupling")
  getCouplingHotspots(@Query("threshold") threshold?: string): {
    data: unknown;
  } {
    return {
      data: this.engineService.getCouplingHotspots(
        threshold ? Number(threshold) : 30,
      ),
    };
  }
}
