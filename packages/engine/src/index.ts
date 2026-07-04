export { ASTParser } from "./ast/parser.js";
export type { ParsedFile } from "./ast/parser.js";

export { GraphBuilder } from "./graph/builder.js";

export { ImpactAnalyzer } from "./impact/analyzer.js";

export { ScoreAnalyzer } from "./score/analyzer.js";

export { PersistentStore, computeFileHash } from "./persistence/store.js";
export type { PersistenceConfig } from "./persistence/store.js";

export { EmbeddingEngine } from "./search/embeddings.js";

export { RuntimeLoop } from "./runtime/loop.js";
export type { RuntimeConfig, IndexStats } from "./runtime/loop.js";

export {
  gitStatus,
  gitDiff,
  gitCommit,
  gitPush,
  gitCreatePR,
  generateCommitMessage,
} from "./runtime/git.js";
export type {
  GitStatus,
  GitFileChange,
  GitDiff,
  GitResult,
} from "./runtime/git.js";

export type {
  NodeType,
  EdgeType,
  GraphNode,
  GraphEdge,
  Graph,
  ImpactResult,
  ComplexityMetrics,
  FileMetrics,
  DevAtlasScore,
  Embedding,
  SearchResult,
  GraphSnapshot,
  ChangeRecord,
  RuntimeState,
} from "./types/index.js";
