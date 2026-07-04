import { existsSync, mkdirSync, rmSync } from "fs";
import { join } from "path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { PersistentStore } from "../persistence/store.js";
import { RuntimeLoop } from "../runtime/loop.js";
import { EmbeddingEngine } from "../search/embeddings.js";
import type { Embedding, GraphNode, GraphSnapshot } from "../types/index.js";

const TEST_DIR = join(process.cwd(), ".devatlas-test");

describe("PersistentStore", () => {
  let store: PersistentStore;

  beforeEach(() => {
    if (!existsSync(TEST_DIR)) {
      mkdirSync(TEST_DIR, { recursive: true });
    }
    store = new PersistentStore({ dataDir: TEST_DIR });
  });

  afterEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true });
    }
  });

  it("should save and load snapshot", () => {
    const snapshot: GraphSnapshot = {
      version: 1,
      timestamp: new Date().toISOString(),
      nodes: [
        {
          id: "test.ts",
          type: "file",
          name: "test.ts",
          path: "test.ts",
          language: "typescript",
          metadata: {},
        },
      ],
      edges: [],
      embeddings: [],
      vocabulary: { terms: [], index: 0 },
      metadata: {
        totalFiles: 1,
        totalNodes: 1,
        totalEdges: 0,
        lastIndexed: new Date().toISOString(),
      },
    };

    store.saveSnapshot(snapshot);
    const loaded = store.loadSnapshot();

    expect(loaded).not.toBeNull();
    expect(loaded?.version).toBe(1);
    expect(loaded?.nodes.length).toBe(1);
  });

  it("should save and load runtime state", () => {
    const state = {
      lastRun: new Date().toISOString(),
      lastIndexedFile: "test.ts",
      totalRuns: 5,
      errors: [],
    };

    store.saveRuntimeState(state);
    const loaded = store.loadRuntimeState();

    expect(loaded.totalRuns).toBe(5);
    expect(loaded.lastIndexedFile).toBe("test.ts");
  });

  it("should append changes", () => {
    store.appendChange({
      timestamp: new Date().toISOString(),
      type: "add",
      path: "test.ts",
      nodeId: "test.ts",
      details: {},
    });

    const changes = store.loadChanges();
    expect(changes.length).toBe(1);
  });
});

describe("EmbeddingEngine", () => {
  let engine: EmbeddingEngine;

  beforeEach(() => {
    engine = new EmbeddingEngine();
  });

  it("should generate embedding for a node", () => {
    const node: GraphNode = {
      id: "test.ts::hello",
      type: "function",
      name: "hello",
      path: "test.ts",
      language: "typescript",
      metadata: {},
    };

    const embedding = engine.generateEmbedding(
      node,
      "export function hello() {}",
    );

    expect(embedding.id).toBe("test.ts::hello");
    expect(embedding.vector.length).toBeGreaterThan(0);
  });

  it("should search embeddings", () => {
    const node1: GraphNode = {
      id: "auth.ts::authenticate",
      type: "function",
      name: "authenticate",
      path: "auth.ts",
      language: "typescript",
      metadata: {},
    };

    const node2: GraphNode = {
      id: "user.ts::getUser",
      type: "function",
      name: "getUser",
      path: "user.ts",
      language: "typescript",
      metadata: {},
    };

    engine.generateEmbedding(
      node1,
      "export function authenticate() { return true; }",
    );
    engine.generateEmbedding(
      node2,
      "export function getUser() { return user; }",
    );

    const results = engine.search("authenticate");

    expect(results.length).toBeGreaterThan(0);
  });

  it("should load embeddings from storage", () => {
    const embeddings: Embedding[] = [
      {
        id: "test.ts",
        vector: [1, 0, 0],
        metadata: { type: "file", name: "test.ts" },
      },
    ];

    engine.loadEmbeddings(embeddings);
    const loaded = engine.getAllEmbeddings();

    expect(loaded.length).toBe(1);
    expect(loaded[0].id).toBe("test.ts");
  });
});

describe("RuntimeLoop", () => {
  let runtime: RuntimeLoop;

  beforeEach(() => {
    if (!existsSync(TEST_DIR)) {
      mkdirSync(TEST_DIR, { recursive: true });
    }
    runtime = new RuntimeLoop({
      rootDir: join(process.cwd(), "../.."),
      dataDir: TEST_DIR,
      sourceDirs: ["packages/engine/src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
    });
  });

  afterEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true });
    }
  });

  it("should index repository", async () => {
    await runtime.indexRepository();

    const state = runtime.getState();
    expect(state.lastIndexedFile).not.toBeNull();
  });

  it("should query impact", async () => {
    await runtime.indexRepository();

    const graph = runtime.getGraph();
    const firstNode = Array.from(graph.nodes.keys())[0];

    if (firstNode) {
      const impact = runtime.queryImpact(firstNode);
      expect(impact.nodeId).toBe(firstNode);
      expect(impact.riskScore).toBeGreaterThanOrEqual(0);
    }
  });

  it("should query score", async () => {
    await runtime.indexRepository();

    const score = runtime.queryScore();
    expect(score.overall).toBeGreaterThanOrEqual(0);
    expect(score.overall).toBeLessThanOrEqual(100);
  });

  it("should search code", async () => {
    await runtime.indexRepository();

    const results = runtime.searchCode("function");
    expect(results.length).toBeGreaterThan(0);
  });
});
