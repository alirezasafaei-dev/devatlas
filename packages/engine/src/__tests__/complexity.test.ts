import { describe, expect, it } from "vitest";

import { ASTParser } from "../ast/parser.js";
import { GraphBuilder } from "../graph/builder.js";
import { ScoreAnalyzer } from "../score/analyzer.js";

describe("Cyclomatic Complexity", () => {
  const parser = new ASTParser();

  it("should compute complexity = 1 for a simple function", () => {
    const code = `
      export function simple(): string {
        return "hello";
      }
    `;
    const result = parser.parseFile("simple.ts", code);
    const fn = result.nodes.find((n) => n.name === "simple");
    expect(fn).toBeDefined();
    expect(fn!.complexity).toBe(1);
  });

  it("should compute complexity = 2 for a function with one if", () => {
    const code = `
      export function withIf(x: number): string {
        if (x > 0) {
          return "positive";
        }
        return "non-positive";
      }
    `;
    const result = parser.parseFile("withIf.ts", code);
    const fn = result.nodes.find((n) => n.name === "withIf");
    expect(fn).toBeDefined();
    expect(fn!.complexity).toBe(2);
  });

  it("should compute complexity for if/else chain", () => {
    const code = `
      export function ifElse(x: number): string {
        if (x > 0) {
          return "positive";
        } else if (x < 0) {
          return "negative";
        } else {
          return "zero";
        }
      }
    `;
    const result = parser.parseFile("ifElse.ts", code);
    const fn = result.nodes.find((n) => n.name === "ifElse");
    expect(fn).toBeDefined();
    // base 1 + if + else if = 3
    expect(fn!.complexity).toBe(3);
  });

  it("should compute complexity for switch/case", () => {
    const code = `
      export function withSwitch(x: number): string {
        switch (x) {
          case 1:
            return "one";
          case 2:
            return "two";
          case 3:
            return "three";
          default:
            return "other";
        }
      }
    `;
    const result = parser.parseFile("switch.ts", code);
    const fn = result.nodes.find((n) => n.name === "withSwitch");
    expect(fn).toBeDefined();
    // base 1 + switch + 3 case clauses = 5
    expect(fn!.complexity).toBe(5);
  });

  it("should compute complexity for && and || operators", () => {
    const code = `
      export function withLogical(x: number, y: number): boolean {
        return x > 0 && y > 0 || x < 0 && y < 0;
      }
    `;
    const result = parser.parseFile("logical.ts", code);
    const fn = result.nodes.find((n) => n.name === "withLogical");
    expect(fn).toBeDefined();
    // base 1 + && + || + && = 4
    expect(fn!.complexity).toBe(4);
  });

  it("should compute complexity for ternary operator", () => {
    const code = `
      export function withTernary(x: number): string {
        return x > 0 ? "positive" : "non-positive";
      }
    `;
    const result = parser.parseFile("ternary.ts", code);
    const fn = result.nodes.find((n) => n.name === "withTernary");
    expect(fn).toBeDefined();
    // base 1 + ternary = 2
    expect(fn!.complexity).toBe(2);
  });

  it("should compute complexity for loops", () => {
    const code = `
      export function withLoops(items: number[]): number {
        let sum = 0;
        for (const item of items) {
          sum += item;
        }
        let i = 0;
        while (i < items.length) {
          sum += items[i];
          i++;
        }
        return sum;
      }
    `;
    const result = parser.parseFile("loops.ts", code);
    const fn = result.nodes.find((n) => n.name === "withLoops");
    expect(fn).toBeDefined();
    // base 1 + for-of + while = 3
    expect(fn!.complexity).toBe(3);
  });

  it("should compute complexity for try/catch", () => {
    const code = `
      export function withTry(x: number): number {
        try {
          return x / 0;
        } catch (e) {
          return -1;
        }
      }
    `;
    const result = parser.parseFile("tryCatch.ts", code);
    const fn = result.nodes.find((n) => n.name === "withTry");
    expect(fn).toBeDefined();
    // base 1 + catch = 2
    expect(fn!.complexity).toBe(2);
  });

  it("should compute complexity for class methods", () => {
    const code = `
      export class Calculator {
        add(a: number, b: number): number {
          if (a > 0 && b > 0) {
            return a + b;
          }
          return 0;
        }
      }
    `;
    const result = parser.parseFile("class.ts", code);
    const fn = result.nodes.find((n) => n.name === "Calculator.add");
    expect(fn).toBeDefined();
    // base 1 + if + && = 3
    expect(fn!.complexity).toBe(3);
  });

  it("should compute complexity for nested control flow", () => {
    const code = `
      export function nested(x: number, y: number): string {
        if (x > 0) {
          for (let i = 0; i < x; i++) {
            if (i === y) {
              return "found";
            }
          }
        }
        return "not found";
      }
    `;
    const result = parser.parseFile("nested.ts", code);
    const fn = result.nodes.find((n) => n.name === "nested");
    expect(fn).toBeDefined();
    // base 1 + if + for + if = 4
    expect(fn!.complexity).toBe(4);
  });
});

describe("ScoreAnalyzer uses real complexity", () => {
  it("should use node.complexity when available", () => {
    const parser = new ASTParser();
    const builder = new GraphBuilder();

    const code = `
      export function complex(x: number): string {
        if (x > 0) {
          return "positive";
        } else if (x < 0) {
          return "negative";
        }
        return "zero";
      }
    `;
    const parsed = parser.parseFile("test.ts", code);
    builder.addParsedFile(parsed);

    const analyzer = new ScoreAnalyzer(builder.getGraph());
    const score = analyzer.calculateDevAtlasScore();

    expect(score.overall).toBeGreaterThanOrEqual(0);
    expect(score.overall).toBeLessThanOrEqual(100);
    expect(score.complexity).toBeGreaterThanOrEqual(1);
  });

  it("should fall back to heuristic for nodes without complexity", () => {
    const graph = {
      nodes: new Map([
        [
          "file.ts::noComplexity",
          {
            id: "file.ts::noComplexity",
            type: "function" as const,
            name: "noComplexity",
            path: "file.ts",
            language: "typescript",
            metadata: {},
            lineCount: 100,
          },
        ],
      ]),
      edges: [],
      adjacency: new Map(),
      reverseAdjacency: new Map(),
    };

    const analyzer = new ScoreAnalyzer(graph);
    const score = analyzer.calculateDevAtlasScore();

    expect(score.overall).toBeGreaterThanOrEqual(0);
    expect(score.overall).toBeLessThanOrEqual(100);
  });
});
