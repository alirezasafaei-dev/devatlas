import { describe, expect, it } from "vitest";

import { ASTParser } from "../ast/parser.js";
import { GraphBuilder } from "../graph/builder.js";
import { ImpactAnalyzer } from "../impact/analyzer.js";
import { ScoreAnalyzer } from "../score/analyzer.js";

describe("ASTParser", () => {
  const parser = new ASTParser();

  it("should parse TypeScript functions", () => {
    const code = `
      export function hello(name: string): string {
        return \`Hello, \${name}!\`;
      }
    `;
    const result = parser.parseFile("test.ts", code);
    expect(result.nodes.length).toBeGreaterThan(0);
    expect(result.nodes.some((n) => n.name === "hello")).toBe(true);
  });

  it("should parse TypeScript classes", () => {
    const code = `
      export class Calculator {
        add(a: number, b: number): number {
          return a + b;
        }
      }
    `;
    const result = parser.parseFile("test.ts", code);
    expect(
      result.nodes.some((n) => n.name === "Calculator" && n.type === "class"),
    ).toBe(true);
  });

  it("should parse imports", () => {
    const code = `
      import { foo } from './bar';
      import type { Baz } from './baz';
    `;
    const result = parser.parseFile("test.ts", code);
    expect(result.imports).toContain("./bar");
    expect(result.imports).toContain("./baz");
  });

  it("should detect NestJS controllers", () => {
    const code = `
      import { Controller, Get } from '@nestjs/common';
      
      @Controller('test')
      export class TestController {
        @Get()
        findAll() {
          return [];
        }
      }
    `;
    const result = parser.parseFile("test.controller.ts", code);
    expect(result.nodes.some((n) => n.type === "controller")).toBe(true);
  });
});

describe("GraphBuilder", () => {
  it("should build graph from parsed files", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code = `
      import { foo } from './bar';
      export function hello() {}
    `;
    const parsed = parser.parseFile("test.ts", code);
    builder.addParsedFile(parsed);

    expect(builder.getNodeCount()).toBeGreaterThan(0);
    expect(builder.getEdgeCount()).toBeGreaterThan(0);
  });

  it("should get nodes by type", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code = `
      export function hello() {}
      export function world() {}
    `;
    const parsed = parser.parseFile("test.ts", code);
    builder.addParsedFile(parsed);

    const functions = builder.getNodesByType("function");
    expect(functions.length).toBe(2);
  });

  it("should get dependencies and dependents", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code1 = `import { bar } from './file2';`;
    const code2 = `export function bar() {}`;

    const parsed1 = parser.parseFile("file1.ts", code1);
    const parsed2 = parser.parseFile("file2.ts", code2);

    builder.addParsedFile(parsed1);
    builder.addParsedFile(parsed2);

    // The file node ID is just the file path
    const deps = builder.getDependencies("file1.ts");
    expect(deps.length).toBeGreaterThan(0);
    expect(deps).toContain("./file2");
  });
});

describe("ImpactAnalyzer", () => {
  it("should analyze impact of changing a node", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code1 = `import { bar } from './file2';`;
    const code2 = `export function bar() {}`;

    const parsed1 = parser.parseFile("file1.ts", code1);
    const parsed2 = parser.parseFile("file2.ts", code2);

    builder.addParsedFile(parsed1);
    builder.addParsedFile(parsed2);

    const analyzer = new ImpactAnalyzer(builder.getGraph());
    const impact = analyzer.analyzeImpact("file2.ts::bar");

    expect(impact.nodeId).toBe("file2.ts::bar");
    expect(impact.riskScore).toBeGreaterThanOrEqual(0);
  });

  it("should find high risk nodes", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code = `
      import { Controller } from '@nestjs/common';
      @Controller('test')
      export class TestController {}
    `;
    const parsed = parser.parseFile("test.controller.ts", code);
    builder.addParsedFile(parsed);

    const analyzer = new ImpactAnalyzer(builder.getGraph());
    const highRisk = analyzer.getHighRiskNodes(0);

    expect(highRisk.length).toBeGreaterThan(0);
  });
});

describe("ScoreAnalyzer", () => {
  it("should calculate DevAtlas score", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code = `
      export function hello() {
        return 'world';
      }
    `;
    const parsed = parser.parseFile("test.ts", code);
    builder.addParsedFile(parsed);

    const analyzer = new ScoreAnalyzer(builder.getGraph());
    const score = analyzer.calculateDevAtlasScore();

    expect(score.overall).toBeGreaterThanOrEqual(0);
    expect(score.overall).toBeLessThanOrEqual(100);
    expect(score.complexity).toBeGreaterThanOrEqual(0);
    expect(score.coupling).toBeGreaterThanOrEqual(0);
    expect(score.cohesion).toBeGreaterThanOrEqual(0);
    expect(score.maintainability).toBeGreaterThanOrEqual(0);
  });

  it("should find complexity hotspots", () => {
    const builder = new GraphBuilder();
    const parser = new ASTParser();

    const code = `
      export function complex() {
        if (true) {
          for (let i = 0; i < 10; i++) {
            if (i > 5) {
              return i;
            }
          }
        }
      }
    `;
    const parsed = parser.parseFile("complex.ts", code);
    builder.addParsedFile(parsed);

    const analyzer = new ScoreAnalyzer(builder.getGraph());
    const hotspots = analyzer.getComplexityHotspots(0);

    expect(hotspots.length).toBeGreaterThan(0);
  });
});
