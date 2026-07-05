export interface GraphNode {
  id: string;
  type: string;
  name: string;
  path: string;
  language: string;
  complexity?: number;
  lineCount?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
  weight: number;
  confidence: number;
}

export interface FileMetrics {
  path: string;
  complexity: {
    cyclomaticComplexity: number;
    cognitiveComplexity: number;
    lineCount: number;
    parameterCount: number;
    nestingDepth: number;
  };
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

export interface ImpactResult {
  nodeId: string;
  directImpact: string[];
  indirectImpact: string[];
  riskScore: number;
  affectedFiles: string[];
  propagationChain: string[][];
}

export interface GraphStats {
  totalFiles: number;
  totalNodes: number;
  totalEdges: number;
  lastIndexed: string | null;
  totalRuns: number;
}
