import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

import type {
  ChangeRecord,
  Embedding,
  GraphEdge,
  GraphNode,
  GraphSnapshot,
  RuntimeState,
} from "../types/index.js";

export function computeFileHash(content: string): string {
  let hash = 5381;
  for (let i = 0; i < content.length; i++) {
    hash = ((hash << 5) + hash + content.charCodeAt(i)) & 0xffffffff;
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export interface PersistenceConfig {
  dataDir: string;
  snapshotFile: string;
  changesFile: string;
  runtimeFile: string;
  fileHashesFile: string;
}

const DEFAULT_CONFIG: PersistenceConfig = {
  dataDir: ".devatlas",
  snapshotFile: "graph-snapshot.json",
  changesFile: "change-history.json",
  runtimeFile: "runtime-state.json",
  fileHashesFile: "file-hashes.json",
};

export class PersistentStore {
  private config: PersistenceConfig;
  private dataDir: string;

  constructor(config: Partial<PersistenceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.dataDir = this.config.dataDir;
    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  saveSnapshot(snapshot: GraphSnapshot): void {
    const filePath = join(this.dataDir, this.config.snapshotFile);
    writeFileSync(filePath, JSON.stringify(snapshot, null, 2), "utf-8");
  }

  loadSnapshot(): GraphSnapshot | null {
    const filePath = join(this.dataDir, this.config.snapshotFile);
    if (!existsSync(filePath)) return null;

    try {
      const data = readFileSync(filePath, "utf-8");
      return JSON.parse(data) as GraphSnapshot;
    } catch {
      return null;
    }
  }

  saveChanges(changes: ChangeRecord[]): void {
    const filePath = join(this.dataDir, this.config.changesFile);
    writeFileSync(filePath, JSON.stringify(changes, null, 2), "utf-8");
  }

  loadChanges(): ChangeRecord[] {
    const filePath = join(this.dataDir, this.config.changesFile);
    if (!existsSync(filePath)) return [];

    try {
      const data = readFileSync(filePath, "utf-8");
      return JSON.parse(data) as ChangeRecord[];
    } catch {
      return [];
    }
  }

  appendChange(change: ChangeRecord): void {
    const changes = this.loadChanges();
    changes.push(change);
    this.saveChanges(changes);
  }

  saveRuntimeState(state: RuntimeState): void {
    const filePath = join(this.dataDir, this.config.runtimeFile);
    writeFileSync(filePath, JSON.stringify(state, null, 2), "utf-8");
  }

  loadRuntimeState(): RuntimeState {
    const filePath = join(this.dataDir, this.config.runtimeFile);
    if (!existsSync(filePath)) {
      return {
        lastRun: null,
        lastIndexedFile: null,
        totalRuns: 0,
        errors: [],
      };
    }

    try {
      const data = readFileSync(filePath, "utf-8");
      return JSON.parse(data) as RuntimeState;
    } catch {
      return {
        lastRun: null,
        lastIndexedFile: null,
        totalRuns: 0,
        errors: [],
      };
    }
  }

  saveFileHashes(hashes: Map<string, string>): void {
    const filePath = join(this.dataDir, this.config.fileHashesFile);
    const obj = Object.fromEntries(hashes);
    writeFileSync(filePath, JSON.stringify(obj, null, 2), "utf-8");
  }

  loadFileHashes(): Map<string, string> {
    const filePath = join(this.dataDir, this.config.fileHashesFile);
    if (!existsSync(filePath)) return new Map();

    try {
      const data = readFileSync(filePath, "utf-8");
      const obj = JSON.parse(data) as Record<string, string>;
      return new Map(Object.entries(obj));
    } catch {
      return new Map();
    }
  }

  createSnapshot(
    nodes: Map<string, GraphNode>,
    edges: GraphEdge[],
    embeddings: Embedding[],
    vocabulary: { terms: string[]; index: number },
  ): GraphSnapshot {
    return {
      version: 1,
      timestamp: new Date().toISOString(),
      nodes: Array.from(nodes.values()),
      edges,
      embeddings,
      vocabulary,
      metadata: {
        totalFiles: Array.from(nodes.values()).filter((n) => n.type === "file")
          .length,
        totalNodes: nodes.size,
        totalEdges: edges.length,
        lastIndexed: new Date().toISOString(),
      },
    };
  }
}
