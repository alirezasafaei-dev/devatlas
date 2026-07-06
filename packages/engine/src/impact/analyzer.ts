import type { Graph, ImpactResult } from "../types/index.js";

export class ImpactAnalyzer {
  private graph: Graph;

  constructor(graph: Graph) {
    this.graph = graph;
  }

  analyzeImpact(nodeId: string, maxDepth: number = 5): ImpactResult {
    const directImpact = this.getDirectDependents(nodeId);
    const indirectImpact = this.getIndirectDependents(nodeId, maxDepth);
    const affectedFiles = this.getAffectedFiles(nodeId, maxDepth);
    const propagationChain = this.getPropagationChain(nodeId, maxDepth);
    const riskScore = this.calculateRiskScore(
      nodeId,
      directImpact,
      indirectImpact,
    );

    return {
      nodeId,
      directImpact,
      indirectImpact,
      riskScore,
      affectedFiles,
      propagationChain,
    };
  }

  private getDirectDependents(nodeId: string): string[] {
    return Array.from(this.graph.reverseAdjacency.get(nodeId) || []);
  }

  private getIndirectDependents(nodeId: string, maxDepth: number): string[] {
    const visited = new Set<string>();
    const queue: Array<{ id: string; depth: number }> = [
      { id: nodeId, depth: 0 },
    ];
    const indirect: string[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current.depth > maxDepth) continue;
      if (visited.has(current.id)) continue;

      visited.add(current.id);

      if (current.depth > 0) {
        indirect.push(current.id);
      }

      const dependents = Array.from(
        this.graph.reverseAdjacency.get(current.id) || [],
      );
      dependents.forEach((dep) => {
        if (!visited.has(dep)) {
          queue.push({ id: dep, depth: current.depth + 1 });
        }
      });
    }

    return indirect;
  }

  private getAffectedFiles(nodeId: string, maxDepth: number): string[] {
    const affected = new Set<string>();
    const visited = new Set<string>();
    const queue: Array<{ id: string; depth: number }> = [
      { id: nodeId, depth: 0 },
    ];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current.depth > maxDepth) continue;
      if (visited.has(current.id)) continue;

      visited.add(current.id);

      const node = this.graph.nodes.get(current.id);
      if (node) {
        affected.add(node.path);
      }

      const dependents = Array.from(
        this.graph.reverseAdjacency.get(current.id) || [],
      );
      dependents.forEach((dep) => {
        if (!visited.has(dep)) {
          queue.push({ id: dep, depth: current.depth + 1 });
        }
      });
    }

    return Array.from(affected);
  }

  private getPropagationChain(nodeId: string, maxDepth: number): string[][] {
    const chains: string[][] = [];
    const visited = new Set<string>();

    const dfs = (currentId: string, path: string[], depth: number) => {
      if (depth > maxDepth) return;
      if (visited.has(currentId)) return;

      visited.add(currentId);
      const currentPath = [...path, currentId];

      const dependents = Array.from(
        this.graph.reverseAdjacency.get(currentId) || [],
      );
      if (dependents.length === 0 && currentPath.length > 1) {
        chains.push(currentPath);
      } else {
        dependents.forEach((dep) => {
          dfs(dep, currentPath, depth + 1);
        });
      }

      visited.delete(currentId);
    };

    dfs(nodeId, [], 0);
    return chains;
  }

  private calculateRiskScore(
    nodeId: string,
    directImpact: string[],
    indirectImpact: string[],
  ): number {
    const node = this.graph.nodes.get(nodeId);
    if (!node) return 0;

    // Base risk from node type
    let baseRisk: number;
    switch (node.type) {
      case "controller":
        baseRisk = 40;
        break;
      case "service":
        baseRisk = 35;
        break;
      case "repository":
        baseRisk = 30;
        break;
      case "interface":
      case "type":
        baseRisk = 25;
        break;
      case "function":
        baseRisk = 20;
        break;
      default:
        baseRisk = 10;
    }

    // Impact multiplier
    const impactMultiplier =
      1 + directImpact.length * 0.1 + indirectImpact.length * 0.05;

    // Complexity multiplier
    const complexityMultiplier = node.complexity ? node.complexity / 10 : 1;

    // Line count multiplier
    const lineMultiplier = node.lineCount
      ? Math.min(node.lineCount / 100, 2)
      : 1;

    const rawScore =
      baseRisk * impactMultiplier * complexityMultiplier * lineMultiplier;
    return Math.min(Math.round(rawScore), 100);
  }

  getHighRiskNodes(
    threshold: number = 50,
  ): Array<{ nodeId: string; riskScore: number }> {
    const results: Array<{ nodeId: string; riskScore: number }> = [];

    this.graph.nodes.forEach((node, nodeId) => {
      const impact = this.analyzeImpact(nodeId);
      if (impact.riskScore >= threshold) {
        results.push({ nodeId, riskScore: impact.riskScore });
      }
    });

    return results.sort((a, b) => b.riskScore - a.riskScore);
  }
}
