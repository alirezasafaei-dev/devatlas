import type { Embedding, GraphNode, SearchResult } from "../types/index.js";

export class EmbeddingEngine {
  private embeddings: Map<string, Embedding> = new Map();
  private storedContent: Map<string, string> = new Map();
  private vocabulary: Map<string, number> = new Map();
  private vocabIndex: number = 0;

  generateEmbedding(node: GraphNode, content: string): Embedding {
    this.storedContent.set(node.id, content);

    const tokens = this.tokenize(content);
    let vocabChanged = false;
    for (const token of tokens) {
      if (!this.vocabulary.has(token)) {
        this.vocabulary.set(token, this.vocabIndex++);
        vocabChanged = true;
      }
    }

    if (vocabChanged) {
      this.rebuildAllVectors();
    }

    const vector = this.textToVector(content);
    const embedding: Embedding = {
      id: node.id,
      vector,
      metadata: {
        type: node.type,
        name: node.name,
        path: node.path,
        language: node.language,
      },
    };

    this.embeddings.set(node.id, embedding);
    return embedding;
  }

  private rebuildAllVectors(): void {
    for (const [id, embedding] of this.embeddings) {
      const content = this.storedContent.get(id);
      if (content) {
        embedding.vector = this.textToVector(content);
      }
    }
  }

  private textToVector(text: string): number[] {
    const tokens = this.tokenize(text);
    const vector = new Array(this.vocabulary.size).fill(0);

    for (const token of tokens) {
      const index = this.vocabulary.get(token);
      if (index !== undefined) {
        vector[index] += 1;
      }
    }

    const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    if (norm > 0) {
      for (let i = 0; i < vector.length; i++) {
        vector[i] /= norm;
      }
    }

    return vector;
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 1);
  }

  search(query: string, topK: number = 10): SearchResult[] {
    const queryVector = this.textToVector(query);
    const results: SearchResult[] = [];

    for (const [id, embedding] of this.embeddings) {
      const score = this.cosineSimilarity(queryVector, embedding.vector);
      if (score > 0.01) {
        results.push({
          id,
          score,
          node: {
            id,
            type: embedding.metadata.type as GraphNode["type"],
            name: embedding.metadata.name as string,
            path: embedding.metadata.path as string,
            language: embedding.metadata.language as string,
            metadata: embedding.metadata,
          },
        });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  getEmbedding(id: string): Embedding | undefined {
    return this.embeddings.get(id);
  }

  getAllEmbeddings(): Embedding[] {
    return Array.from(this.embeddings.values());
  }

  loadEmbeddings(embeddings: Embedding[]): void {
    this.embeddings.clear();
    for (const embedding of embeddings) {
      this.embeddings.set(embedding.id, embedding);
    }
  }

  getVocabulary(): { terms: string[]; index: number } {
    return {
      terms: Array.from(this.vocabulary.keys()),
      index: this.vocabIndex,
    };
  }

  loadVocabulary(vocabulary: { terms: string[]; index: number }): void {
    this.vocabulary.clear();
    this.vocabIndex = vocabulary.index;
    for (let i = 0; i < vocabulary.terms.length; i++) {
      this.vocabulary.set(vocabulary.terms[i], i);
    }
  }
}
