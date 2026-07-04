import { existsSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { join } from "path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { computeFileHash, PersistentStore } from "../persistence/store.js";
import { RuntimeLoop } from "../runtime/loop.js";

const TEST_DIR = join(process.cwd(), ".devatlas-incremental-test");

describe("computeFileHash", () => {
  it("should return consistent hash for same content", () => {
    const hash1 = computeFileHash("hello world");
    const hash2 = computeFileHash("hello world");
    expect(hash1).toBe(hash2);
  });

  it("should return different hash for different content", () => {
    const hash1 = computeFileHash("hello world");
    const hash2 = computeFileHash("hello world!");
    expect(hash1).not.toBe(hexString(hash2));
  });

  it("should return hex string of expected length", () => {
    const hash = computeFileHash("test");
    expect(hash).toMatch(/^[0-9a-f]{8}$/);
  });

  it("should handle empty string", () => {
    const hash = computeFileHash("");
    expect(hash).toMatch(/^[0-9a-f]{8}$/);
  });
});

function hexString(hash: string): string {
  return hash;
}

describe("PersistentStore file hashes", () => {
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

  it("should save and load file hashes", () => {
    const hashes = new Map([
      ["src/a.ts", "abc12345"],
      ["src/b.ts", "def67890"],
    ]);

    store.saveFileHashes(hashes);
    const loaded = store.loadFileHashes();

    expect(loaded.size).toBe(2);
    expect(loaded.get("src/a.ts")).toBe("abc12345");
    expect(loaded.get("src/b.ts")).toBe("def67890");
  });

  it("should return empty map when no hashes file exists", () => {
    const loaded = store.loadFileHashes();
    expect(loaded.size).toBe(0);
  });

  it("should overwrite existing hashes", () => {
    const hashes1 = new Map([["src/a.ts", "first"]]);
    store.saveFileHashes(hashes1);

    const hashes2 = new Map([
      ["src/a.ts", "second"],
      ["src/b.ts", "new"],
    ]);
    store.saveFileHashes(hashes2);

    const loaded = store.loadFileHashes();
    expect(loaded.size).toBe(2);
    expect(loaded.get("src/a.ts")).toBe("second");
    expect(loaded.get("src/b.ts")).toBe("new");
  });
});

describe("RuntimeLoop incremental indexing", () => {
  let runtime: RuntimeLoop;
  const sourceDir = join(TEST_DIR, "src");

  beforeEach(() => {
    if (!existsSync(TEST_DIR)) {
      mkdirSync(TEST_DIR, { recursive: true });
    }
    if (!existsSync(sourceDir)) {
      mkdirSync(sourceDir, { recursive: true });
    }
    writeFileSync(join(sourceDir, "a.ts"), "export function hello() {}");
    writeFileSync(join(sourceDir, "b.ts"), "export function world() {}");

    runtime = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: false,
    });
  });

  afterEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true });
    }
  });

  it("should do full index on first run", async () => {
    const stats = await runtime.indexRepository();

    expect(stats.total).toBe(2);
    expect(stats.changed).toBe(2);
    expect(stats.added).toBe(2);
    expect(stats.unchanged).toBe(0);
  });

  it("should skip unchanged files on second run", async () => {
    await runtime.indexRepository();

    const runtime2 = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: false,
    });

    const stats = await runtime2.indexRepository();

    expect(stats.total).toBe(2);
    expect(stats.unchanged).toBe(2);
    expect(stats.changed).toBe(0);
    expect(stats.added).toBe(0);
  });

  it("should detect changed files", async () => {
    await runtime.indexRepository();

    writeFileSync(
      join(sourceDir, "a.ts"),
      'export function hello() { return "changed"; }',
    );

    const runtime2 = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: false,
    });

    const stats = await runtime2.indexRepository();

    expect(stats.total).toBe(2);
    expect(stats.changed).toBe(1);
    expect(stats.unchanged).toBe(1);
    expect(stats.added).toBe(0);
  });

  it("should force full re-index with force flag", async () => {
    await runtime.indexRepository();

    const runtime2 = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: true,
    });

    const stats = await runtime2.indexRepository();

    expect(stats.total).toBe(2);
    expect(stats.changed).toBe(2);
    expect(stats.unchanged).toBe(0);
  });

  it("should detect new files", async () => {
    await runtime.indexRepository();

    writeFileSync(join(sourceDir, "c.ts"), "export function newer() {}");

    const runtime2 = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: false,
    });

    const stats = await runtime2.indexRepository();

    expect(stats.total).toBe(3);
    expect(stats.changed).toBe(1);
    expect(stats.added).toBe(1);
    expect(stats.unchanged).toBe(2);
  });

  it("should detect removed files", async () => {
    await runtime.indexRepository();

    rmSync(join(sourceDir, "b.ts"));

    const runtime2 = new RuntimeLoop({
      rootDir: TEST_DIR,
      dataDir: join(TEST_DIR, ".devatlas"),
      sourceDirs: ["src"],
      extensions: [".ts"],
      watchMode: false,
      indexOnStart: false,
      force: false,
    });

    const stats = await runtime2.indexRepository();

    expect(stats.total).toBe(1);
    expect(stats.changed).toBe(0);
    expect(stats.unchanged).toBe(1);
    expect(stats.removed).toBe(1);
  });

  it("should return valid duration", async () => {
    const stats = await runtime.indexRepository();
    expect(stats.duration).toBeGreaterThanOrEqual(0);
  });
});
