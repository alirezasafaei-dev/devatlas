import { readdirSync, readFileSync, statSync, watch } from "fs";
import { extname, join, relative } from "path";

import { ASTParser } from "../ast/parser.js";
import { GraphBuilder } from "../graph/builder.js";
import { ImpactAnalyzer } from "../impact/analyzer.js";
import { PersistentStore } from "../persistence/store.js";
import { ScoreAnalyzer } from "../score/analyzer.js";
import { EmbeddingEngine } from "../search/embeddings.js";
import type { RuntimeState } from "../types/index.js";

export interface RuntimeConfig {
  rootDir: string;
  dataDir: string;
  sourceDirs: string[];
  extensions: string[];
  watchMode: boolean;
  indexOnStart: boolean;
}

const DEFAULT_CONFIG: RuntimeConfig = {
  rootDir: process.cwd(),
  dataDir: ".devatlas",
  sourceDirs: ["apps", "packages"],
  extensions: [".ts", ".tsx", ".js", ".jsx"],
  watchMode: false,
  indexOnStart: true,
};

export class RuntimeLoop {
  private config: RuntimeConfig;
  private parser: ASTParser;
  private graphBuilder: GraphBuilder;
  private embeddingEngine: EmbeddingEngine;
  private store: PersistentStore;
  private state: RuntimeState;
  private isRunning: boolean = false;

  constructor(config: Partial<RuntimeConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.parser = new ASTParser();
    this.graphBuilder = new GraphBuilder();
    this.embeddingEngine = new EmbeddingEngine();
    this.store = new PersistentStore({ dataDir: this.config.dataDir });
    this.state = this.store.loadRuntimeState();
  }

  async start(): Promise<void> {
    console.log("DevAtlas Runtime Engine starting...");
    console.log(`Root directory: ${this.config.rootDir}`);
    console.log(`Data directory: ${this.config.dataDir}`);

    if (this.config.indexOnStart) {
      await this.indexRepository();
    }

    if (this.config.watchMode) {
      this.startWatching();
    }

    this.state.lastRun = new Date().toISOString();
    this.state.totalRuns++;
    this.store.saveRuntimeState(this.state);
  }

  async indexRepository(): Promise<void> {
    if (this.isRunning) {
      console.log("Indexing already in progress...");
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    console.log("Starting full repository index...");

    const files = this.collectSourceFiles();
    console.log(`Found ${files.length} source files`);

    let indexed = 0;
    for (const file of files) {
      try {
        await this.indexFile(file);
        indexed++;
        if (indexed % 50 === 0) {
          console.log(`  Indexed ${indexed}/${files.length} files...`);
        }
      } catch (error) {
        this.state.errors.push(`Failed to index ${file}: ${error}`);
      }
    }

    const snapshot = this.store.createSnapshot(
      this.graphBuilder.getGraph().nodes,
      this.graphBuilder.getGraph().edges,
      this.embeddingEngine.getAllEmbeddings(),
    );
    this.store.saveSnapshot(snapshot);

    const duration = Date.now() - startTime;
    console.log(`Indexing complete: ${indexed} files in ${duration}ms`);
    console.log(
      `Graph: ${this.graphBuilder.getNodeCount()} nodes, ${this.graphBuilder.getEdgeCount()} edges`,
    );

    this.isRunning = false;
  }

  async indexFile(filePath: string): Promise<void> {
    const content = readFileSync(filePath, "utf-8");
    const relativePath = relative(this.config.rootDir, filePath);

    const parsed = this.parser.parseFile(relativePath, content);
    this.graphBuilder.addParsedFile(parsed);

    for (const node of parsed.nodes) {
      this.embeddingEngine.generateEmbedding(node, content);
    }

    this.store.appendChange({
      timestamp: new Date().toISOString(),
      type: "update",
      path: relativePath,
      nodeId: relativePath,
      details: { nodeCount: parsed.nodes.length },
    });

    this.state.lastIndexedFile = relativePath;
  }

  private collectSourceFiles(): string[] {
    const files: string[] = [];

    for (const dir of this.config.sourceDirs) {
      const dirPath = join(this.config.rootDir, dir);
      if (statSync(dirPath).isDirectory()) {
        this.walkDirectory(dirPath, files);
      }
    }

    return files;
  }

  private walkDirectory(dir: string, files: string[]): void {
    const entries = readdirSync(dir);

    for (const entry of entries) {
      const fullPath = join(dir, entry);
      const stat = statSync(fullPath);

      if (stat.isDirectory()) {
        if (
          ![
            "node_modules",
            "dist",
            ".next",
            ".turbo",
            ".git",
            ".devatlas",
          ].includes(entry)
        ) {
          this.walkDirectory(fullPath, files);
        }
      } else if (this.config.extensions.includes(extname(entry))) {
        files.push(fullPath);
      }
    }
  }

  private startWatching(): void {
    console.log("Starting file watcher...");

    for (const dir of this.config.sourceDirs) {
      const dirPath = join(this.config.rootDir, dir);
      if (statSync(dirPath).isDirectory()) {
        watch(dirPath, { recursive: true }, (eventType, filename) => {
          if (
            filename &&
            this.config.extensions.some((ext) => filename.endsWith(ext))
          ) {
            console.log(`File changed: ${filename}`);
            const fullPath = join(dirPath, filename);
            this.indexFile(fullPath).catch(console.error);
          }
        });
      }
    }
  }

  queryImpact(nodeId: string): ReturnType<ImpactAnalyzer["analyzeImpact"]> {
    const graph = this.graphBuilder.getGraph();
    const analyzer = new ImpactAnalyzer(graph);
    return analyzer.analyzeImpact(nodeId);
  }

  queryScore(): ReturnType<ScoreAnalyzer["calculateDevAtlasScore"]> {
    const graph = this.graphBuilder.getGraph();
    const analyzer = new ScoreAnalyzer(graph);
    return analyzer.calculateDevAtlasScore();
  }

  searchCode(query: string, topK: number = 10) {
    return this.embeddingEngine.search(query, topK);
  }

  getState(): RuntimeState {
    return { ...this.state };
  }

  getGraph() {
    return this.graphBuilder.getGraph();
  }
}
