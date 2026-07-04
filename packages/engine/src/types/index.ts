export type NodeType =
  | "file"
  | "function"
  | "class"
  | "interface"
  | "type"
  | "enum"
  | "module"
  | "route"
  | "controller"
  | "service"
  | "repository";

export type EdgeType =
  | "import"
  | "export"
  | "call"
  | "extend"
  | "implement"
  | "depend"
  | "impact"
  | "override";

export interface GraphNode {
  id: string;
  type: NodeType;
  name: string;
  path: string;
  language: string;
  metadata: Record<string, unknown>;
  complexity?: number;
  lineCount?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: EdgeType;
  weight: number;
  confidence: number;
}

export interface Graph {
  nodes: Map<string, GraphNode>;
  edges: GraphEdge[];
  adjacency: Map<string, Set<string>>;
  reverseAdjacency: Map<string, Set<string>>;
}

export interface ImpactResult {
  nodeId: string;
  directImpact: string[];
  indirectImpact: string[];
  riskScore: number;
  affectedFiles: string[];
  propagationChain: string[][];
}

export interface ComplexityMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  lineCount: number;
  parameterCount: number;
  nestingDepth: number;
}

export interface FileMetrics {
  path: string;
  complexity: ComplexityMetrics;
  coupling: number;
  cohesion: number;
  maintainability: number;
}

export interface DevAtlasScore {
  overall: number;
  complexity: number;
  coupling: number;
  cohesion: number;
  maintainability: number;
  details: FileMetrics[];
}

export interface Embedding {
  id: string;
  vector: number[];
  metadata: Record<string, unknown>;
}

export interface SearchResult {
  id: string;
  score: number;
  node: GraphNode;
}

export interface GraphSnapshot {
  version: number;
  timestamp: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  embeddings: Embedding[];
  vocabulary: { terms: string[]; index: number };
  metadata: {
    totalFiles: number;
    totalNodes: number;
    totalEdges: number;
    lastIndexed: string;
  };
}

export interface ChangeRecord {
  timestamp: string;
  type: "add" | "update" | "delete";
  path: string;
  nodeId: string;
  details: Record<string, unknown>;
}

export interface RuntimeState {
  lastRun: string | null;
  lastIndexedFile: string | null;
  totalRuns: number;
  errors: string[];
}
