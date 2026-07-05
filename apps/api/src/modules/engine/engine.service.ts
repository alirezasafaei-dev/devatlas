import type { DevAtlasScore, GraphStats, ImpactResult } from "@devatlas/types";
import type { OnModuleInit } from "@nestjs/common";
import { Inject, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

interface RuntimeHandle {
  queryScore(): DevAtlasScore;
  getGraph(): { nodes: Map<string, unknown>; edges: unknown[] };
  getState(): { lastRun: string | null; totalRuns: number };
  queryImpact(nodeId: string): ImpactResult;
  searchCode(query: string, topK: number): unknown[];
}

interface AnalyzerHandle {
  getComplexityHotspots(
    threshold: number,
  ): Array<{ path: string; complexity: number }>;
  getCouplingHotspots(
    threshold: number,
  ): Array<{ path: string; coupling: number }>;
}

interface EngineProxy {
  isReady(): boolean;
  getScore(): DevAtlasScore | null;
  getGraphStats(): GraphStats | null;
  getImpact(nodeId: string): ImpactResult | null;
  searchCode(query: string, topK?: number): unknown[];
  getComplexityHotspots(threshold?: number): unknown[];
  getCouplingHotspots(threshold?: number): unknown[];
}

class NoopEngine implements EngineProxy {
  isReady(): boolean {
    return false;
  }
  getScore(): null {
    return null;
  }
  getGraphStats(): null {
    return null;
  }
  getImpact(): null {
    return null;
  }
  searchCode(): [] {
    return [];
  }
  getComplexityHotspots(): [] {
    return [];
  }
  getCouplingHotspots(): [] {
    return [];
  }
}

@Injectable()
export class EngineService implements OnModuleInit {
  private readonly logger = new Logger(EngineService.name);
  private engine: EngineProxy = new NoopEngine();

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const mod = await import("@devatlas/engine");
      const { RuntimeLoop, ScoreAnalyzer } = mod as {
        RuntimeLoop: new (config: Record<string, unknown>) => RuntimeHandle;
        ScoreAnalyzer: new (
          graph: ReturnType<RuntimeHandle["getGraph"]>,
        ) => AnalyzerHandle;
      };
      const rootDir = this.configService.get<string>(
        "engine.rootDir",
        process.cwd(),
      );
      const sourceDirs = this.configService.get<string[]>("engine.sourceDirs", [
        "apps",
        "packages",
      ]);
      this.logger.log(
        `Engine: rootDir=${rootDir}, sourceDirs=${sourceDirs.join(",")}`,
      );
      const runtime = new RuntimeLoop({
        rootDir,
        sourceDirs,
        indexOnStart: true,
        watchMode: false,
      });
      await (runtime as unknown as { start(): Promise<void> }).start();
      this.engine = new LiveEngine(runtime, ScoreAnalyzer);
      this.logger.log("Engine initialized and index complete");
    } catch {
      this.logger.warn("Engine init skipped (content-only mode)");
    }
  }

  isReady(): boolean {
    return this.engine.isReady();
  }

  getScore(): DevAtlasScore | null {
    return this.engine.getScore();
  }

  getGraphStats(): GraphStats | null {
    return this.engine.getGraphStats();
  }

  getImpact(nodeId: string): ImpactResult | null {
    return this.engine.getImpact(nodeId);
  }

  searchCode(query: string, topK = 10): unknown[] {
    return this.engine.searchCode(query, topK);
  }

  getComplexityHotspots(threshold = 20): unknown[] {
    return this.engine.getComplexityHotspots(threshold);
  }

  getCouplingHotspots(threshold = 30): unknown[] {
    return this.engine.getCouplingHotspots(threshold);
  }
}

class LiveEngine implements EngineProxy {
  private logger = new Logger(LiveEngine.name);

  constructor(
    private runtime: RuntimeHandle,
    private ScoreAnalyzer: new (
      graph: ReturnType<RuntimeHandle["getGraph"]>,
    ) => AnalyzerHandle,
  ) {}

  isReady(): boolean {
    return true;
  }

  getScore(): DevAtlasScore | null {
    try {
      return this.runtime.queryScore();
    } catch (err) {
      this.logger.error("Failed to compute score", err);
      return null;
    }
  }

  getGraphStats(): GraphStats | null {
    try {
      const graph = this.runtime.getGraph();
      const state = this.runtime.getState();
      return {
        totalFiles: graph.nodes.size,
        totalNodes: graph.nodes.size,
        totalEdges: graph.edges.length,
        lastIndexed: state.lastRun,
        totalRuns: state.totalRuns,
      };
    } catch (err) {
      this.logger.error("Failed to get graph stats", err);
      return null;
    }
  }

  getImpact(nodeId: string): ImpactResult | null {
    try {
      return this.runtime.queryImpact(nodeId);
    } catch (err) {
      this.logger.error(`Failed to get impact for ${nodeId}`, err);
      return null;
    }
  }

  searchCode(query: string, topK = 10): unknown[] {
    try {
      return this.runtime.searchCode(query, topK);
    } catch (err) {
      this.logger.error(`Search failed for query: ${query}`, err);
      return [];
    }
  }

  getComplexityHotspots(threshold = 20): unknown[] {
    try {
      const graph = this.runtime.getGraph();
      const analyzer = new this.ScoreAnalyzer(graph);
      return analyzer.getComplexityHotspots(threshold);
    } catch (err) {
      this.logger.error("Failed to get complexity hotspots", err);
      return [];
    }
  }

  getCouplingHotspots(threshold = 30): unknown[] {
    try {
      const graph = this.runtime.getGraph();
      const analyzer = new this.ScoreAnalyzer(graph);
      return analyzer.getCouplingHotspots(threshold);
    } catch (err) {
      this.logger.error("Failed to get coupling hotspots", err);
      return [];
    }
  }
}
