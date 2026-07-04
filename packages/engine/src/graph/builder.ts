import type { ParsedFile } from "../ast/parser.js";
import type {
  EdgeType,
  Graph,
  GraphEdge,
  GraphNode,
  NodeType,
} from "../types/index.js";

export class GraphBuilder {
  private graph: Graph;

  constructor() {
    this.graph = {
      nodes: new Map(),
      edges: [],
      adjacency: new Map(),
      reverseAdjacency: new Map(),
    };
  }

  addParsedFile(parsed: ParsedFile): void {
    // Add all nodes
    parsed.nodes.forEach((node) => {
      this.addNode(node);
    });

    // Add import edges
    parsed.nodes.forEach((node) => {
      parsed.imports.forEach((importPath) => {
        this.addEdge(node.id, importPath, "import", 1, 0.9);
      });
    });

    // Add export edges
    parsed.nodes.forEach((node) => {
      parsed.exports.forEach((exportPath) => {
        this.addEdge(node.id, exportPath, "export", 1, 0.9);
      });
    });
  }

  addNode(node: GraphNode): void {
    this.graph.nodes.set(node.id, node);
    if (!this.graph.adjacency.has(node.id)) {
      this.graph.adjacency.set(node.id, new Set());
    }
    if (!this.graph.reverseAdjacency.has(node.id)) {
      this.graph.reverseAdjacency.set(node.id, new Set());
    }
  }

  addEdge(
    source: string,
    target: string,
    type: EdgeType,
    weight: number = 1,
    confidence: number = 1,
  ): void {
    const edge: GraphEdge = { source, target, type, weight, confidence };
    this.graph.edges.push(edge);

    // Update adjacency lists
    if (!this.graph.adjacency.has(source)) {
      this.graph.adjacency.set(source, new Set());
    }
    this.graph.adjacency.get(source)!.add(target);

    if (!this.graph.reverseAdjacency.has(target)) {
      this.graph.reverseAdjacency.set(target, new Set());
    }
    this.graph.reverseAdjacency.get(target)!.add(source);
  }

  getNode(id: string): GraphNode | undefined {
    return this.graph.nodes.get(id);
  }

  getNodesByType(type: NodeType): GraphNode[] {
    return Array.from(this.graph.nodes.values()).filter((n) => n.type === type);
  }

  getEdgesFrom(nodeId: string): GraphEdge[] {
    return this.graph.edges.filter((e) => e.source === nodeId);
  }

  getEdgesTo(nodeId: string): GraphEdge[] {
    return this.graph.edges.filter((e) => e.target === nodeId);
  }

  getDependencies(nodeId: string): string[] {
    return Array.from(this.graph.adjacency.get(nodeId) || []);
  }

  getDependents(nodeId: string): string[] {
    return Array.from(this.graph.reverseAdjacency.get(nodeId) || []);
  }

  getNodeCount(): number {
    return this.graph.nodes.size;
  }

  getEdgeCount(): number {
    return this.graph.edges.length;
  }

  getGraph(): Graph {
    return this.graph;
  }

  getStats(): {
    totalNodes: number;
    totalEdges: number;
    nodesByType: Record<string, number>;
    edgesByType: Record<string, number>;
  } {
    const nodesByType: Record<string, number> = {};
    const edgesByType: Record<string, number> = {};

    this.graph.nodes.forEach((node) => {
      nodesByType[node.type] = (nodesByType[node.type] || 0) + 1;
    });

    this.graph.edges.forEach((edge) => {
      edgesByType[edge.type] = (edgesByType[edge.type] || 0) + 1;
    });

    return {
      totalNodes: this.graph.nodes.size,
      totalEdges: this.graph.edges.length,
      nodesByType,
      edgesByType,
    };
  }
}
