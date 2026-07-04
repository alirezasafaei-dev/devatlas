import type {
  Graph,
  GraphNode,
  FileMetrics,
  DevAtlasScore,
  ComplexityMetrics,
} from "../types/index.js";

export class ScoreAnalyzer {
  private graph: Graph;

  constructor(graph: Graph) {
    this.graph = graph;
  }

  calculateDevAtlasScore(): DevAtlasScore {
    const details = this.calculateFileMetrics();
    const complexity = this.calculateAverageComplexity(details);
    const coupling = this.calculateAverageCoupling(details);
    const cohesion = this.calculateAverageCohesion(details);
    const maintainability = this.calculateAverageMaintainability(details);

    const overall = Math.round(
      complexity * 0.25 +
        coupling * 0.25 +
        cohesion * 0.25 +
        maintainability * 0.25,
    );

    return {
      overall,
      complexity,
      coupling,
      cohesion,
      maintainability,
      details,
    };
  }

  private calculateFileMetrics(): FileMetrics[] {
    const fileMap = new Map<string, GraphNode[]>();

    this.graph.nodes.forEach((node) => {
      const existing = fileMap.get(node.path) || [];
      existing.push(node);
      fileMap.set(node.path, existing);
    });

    const metrics: FileMetrics[] = [];

    fileMap.forEach((nodes, path) => {
      const complexity = this.calculateComplexityMetrics(nodes);
      const coupling = this.calculateCoupling(path);
      const cohesion = this.calculateCohesion(nodes);
      const maintainability = this.calculateMaintainability(
        complexity,
        coupling,
        cohesion,
      );

      metrics.push({
        path,
        complexity,
        coupling,
        cohesion,
        maintainability,
      });
    });

    return metrics;
  }

  private calculateComplexityMetrics(nodes: GraphNode[]): ComplexityMetrics {
    let totalLines = 0;
    let totalParams = 0;
    let maxNesting = 0;
    let totalCyclomatic = 0;
    let functionNodeCount = 0;

    nodes.forEach((node) => {
      totalLines += node.lineCount || 0;
      totalParams += (node.metadata.parameterCount as number) || 0;
      maxNesting = Math.max(
        maxNesting,
        (node.metadata.nestingDepth as number) || 0,
      );

      if (
        node.complexity !== undefined &&
        (node.type === "function" ||
          node.type === "controller" ||
          node.type === "service")
      ) {
        totalCyclomatic += node.complexity;
        functionNodeCount++;
      }
    });

    let cyclomaticComplexity: number;
    if (functionNodeCount > 0) {
      cyclomaticComplexity = Math.round(totalCyclomatic / functionNodeCount);
    } else {
      cyclomaticComplexity = Math.max(
        1,
        Math.round(nodes.length * 1.5 + totalLines / 50),
      );
    }

    const cognitiveComplexity = Math.max(
      1,
      Math.round(cyclomaticComplexity * 1.2 + maxNesting * 2),
    );

    return {
      cyclomaticComplexity: Math.max(1, cyclomaticComplexity),
      cognitiveComplexity: Math.max(1, cognitiveComplexity),
      lineCount: totalLines,
      parameterCount: totalParams,
      nestingDepth: maxNesting,
    };
  }

  private calculateCoupling(filePath: string): number {
    const dependents = Array.from(
      this.graph.reverseAdjacency.get(filePath) || [],
    );
    const dependencies = Array.from(this.graph.adjacency.get(filePath) || []);

    // Coupling = (incoming + outgoing) / total nodes
    const totalNodes = this.graph.nodes.size;
    if (totalNodes === 0) return 0;

    const coupling =
      ((dependents.length + dependencies.length) / totalNodes) * 100;
    return Math.min(Math.round(coupling), 100);
  }

  private calculateCohesion(nodes: GraphNode[]): number {
    if (nodes.length <= 1) return 100;

    // Cohesion based on how many nodes are in the same file
    // Higher is better - more related functions in one file
    const functionCount = nodes.filter((n) => n.type === "function").length;
    const classCount = nodes.filter((n) => n.type === "class").length;

    // Simple heuristic: more functions in one file = higher cohesion
    const cohesion = Math.min(
      100,
      Math.round((functionCount + classCount * 2) * 10),
    );
    return cohesion;
  }

  private calculateMaintainability(
    complexity: ComplexityMetrics,
    coupling: number,
    cohesion: number,
  ): number {
    // Maintainability = 100 - (complexity penalty + coupling penalty - cohesion bonus)
    const complexityPenalty = Math.min(30, complexity.cyclomaticComplexity * 2);
    const couplingPenalty = Math.min(30, coupling);
    const cohesionBonus = Math.min(20, cohesion / 5);

    const maintainability = Math.max(
      0,
      Math.min(100, 100 - complexityPenalty - couplingPenalty + cohesionBonus),
    );
    return Math.round(maintainability);
  }

  private calculateAverageComplexity(metrics: FileMetrics[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce(
      (sum, m) => sum + m.complexity.cyclomaticComplexity,
      0,
    );
    return Math.round(total / metrics.length);
  }

  private calculateAverageCoupling(metrics: FileMetrics[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce((sum, m) => sum + m.coupling, 0);
    return Math.round(total / metrics.length);
  }

  private calculateAverageCohesion(metrics: FileMetrics[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce((sum, m) => sum + m.cohesion, 0);
    return Math.round(total / metrics.length);
  }

  private calculateAverageMaintainability(metrics: FileMetrics[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce((sum, m) => sum + m.maintainability, 0);
    return Math.round(total / metrics.length);
  }

  getComplexityHotspots(
    threshold: number = 20,
  ): Array<{ path: string; complexity: number }> {
    const metrics = this.calculateFileMetrics();
    return metrics
      .filter((m) => m.complexity.cyclomaticComplexity >= threshold)
      .map((m) => ({
        path: m.path,
        complexity: m.complexity.cyclomaticComplexity,
      }))
      .sort((a, b) => b.complexity - a.complexity);
  }

  getCouplingHotspots(
    threshold: number = 30,
  ): Array<{ path: string; coupling: number }> {
    const metrics = this.calculateFileMetrics();
    return metrics
      .filter((m) => m.coupling >= threshold)
      .map((m) => ({ path: m.path, coupling: m.coupling }))
      .sort((a, b) => b.coupling - a.coupling);
  }
}
