#!/usr/bin/env node

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { ASTParser, GraphBuilder, ImpactAnalyzer, ScoreAnalyzer } from '../packages/engine/dist/index.js';

const ROOT_DIR = '/home/dev13/my-project/sites/live/devatlas';
const SOURCE_DIRS = ['apps', 'packages'];
const EXTENSIONS = ['.ts', '.tsx'];

function getAllSourceFiles(dir, files = []) {
  const entries = readdirSync(dir);
  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      // Skip node_modules, dist, .next, .turbo
      if (['node_modules', 'dist', '.next', '.turbo', '.git'].includes(entry)) continue;
      getAllSourceFiles(fullPath, files);
    } else if (EXTENSIONS.includes(extname(entry))) {
      files.push(fullPath);
    }
  }
  return files;
}

async function main() {
  console.log('DevAtlas Codebase Analysis');
  console.log('==========================\n');

  // Collect all source files
  const files = [];
  for (const dir of SOURCE_DIRS) {
    const dirPath = join(ROOT_DIR, dir);
    if (statSync(dirPath).isDirectory()) {
      getAllSourceFiles(dirPath, files);
    }
  }

  console.log(`Found ${files.length} source files\n`);

  // Parse all files
  const parser = new ASTParser();
  const graphBuilder = new GraphBuilder();

  for (const file of files) {
    try {
      const content = readFileSync(file, 'utf-8');
      const relativePath = file.replace(ROOT_DIR + '/', '');
      const parsed = parser.parseFile(relativePath, content);
      graphBuilder.addParsedFile(parsed);
    } catch (err) {
      console.error(`Error parsing ${file}: ${err.message}`);
    }
  }

  // Get graph stats
  const stats = graphBuilder.getStats();
  console.log('Graph Statistics:');
  console.log(`  Total Nodes: ${stats.totalNodes}`);
  console.log(`  Total Edges: ${stats.totalEdges}`);
  console.log('\n  Nodes by Type:');
  for (const [type, count] of Object.entries(stats.nodesByType)) {
    console.log(`    ${type}: ${count}`);
  }
  console.log('\n  Edges by Type:');
  for (const [type, count] of Object.entries(stats.edgesByType)) {
    console.log(`    ${type}: ${count}`);
  }

  // Impact Analysis
  const graph = graphBuilder.getGraph();
  const impactAnalyzer = new ImpactAnalyzer(graph);

  console.log('\n\nHigh Risk Nodes (Risk Score >= 50):');
  const highRisk = impactAnalyzer.getHighRiskNodes(50);
  for (const { nodeId, riskScore } of highRisk.slice(0, 10)) {
    const node = graph.nodes.get(nodeId);
    console.log(`  ${node?.name || nodeId} (${node?.type}): ${riskScore}`);
  }

  // Score Analysis
  const scoreAnalyzer = new ScoreAnalyzer(graph);
  const score = scoreAnalyzer.calculateDevAtlasScore();

  console.log('\n\nDevAtlas Score:');
  console.log(`  Overall: ${score.overall}/100`);
  console.log(`  Complexity: ${score.complexity}/100`);
  console.log(`  Coupling: ${score.coupling}/100`);
  console.log(`  Cohesion: ${score.cohesion}/100`);
  console.log(`  Maintainability: ${score.maintainability}/100`);

  // Complexity Hotspots
  const complexityHotspots = scoreAnalyzer.getComplexityHotspots(10);
  if (complexityHotspots.length > 0) {
    console.log('\n\nComplexity Hotspots (CC >= 10):');
    for (const { path, complexity } of complexityHotspots.slice(0, 10)) {
      console.log(`  ${path}: ${complexity}`);
    }
  }

  // Coupling Hotspots
  const couplingHotspots = scoreAnalyzer.getCouplingHotspots(20);
  if (couplingHotspots.length > 0) {
    console.log('\n\nCoupling Hotspots (Coupling >= 20):');
    for (const { path, coupling } of couplingHotspots.slice(0, 10)) {
      console.log(`  ${path}: ${coupling}`);
    }
  }

  console.log('\n\nAnalysis complete.');
}

main().catch(console.error);
