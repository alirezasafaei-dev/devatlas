#!/usr/bin/env node

import { RuntimeLoop } from '../packages/engine/dist/index.js';

const args = process.argv.slice(2);
const command = args[0];

const config = {
  rootDir: process.cwd(),
  dataDir: '.devatlas',
  sourceDirs: ['apps', 'packages'],
  extensions: ['.ts', '.tsx', '.js', '.jsx'],
  watchMode: command === 'watch',
  indexOnStart: true,
};

const runtime = new RuntimeLoop(config);

async function main() {
  switch (command) {
    case 'index':
      console.log('Running full index...');
      await runtime.indexRepository();
      console.log('Done.');
      break;

    case 'watch':
      console.log('Starting in watch mode...');
      await runtime.start();
      break;

    case 'impact':
      if (!args[1]) {
        console.error('Usage: devatlas impact <nodeId>');
        process.exit(1);
      }
      await runtime.start();
      const impact = runtime.queryImpact(args[1]);
      console.log(JSON.stringify(impact, null, 2));
      break;

    case 'score':
      await runtime.start();
      const score = runtime.queryScore();
      console.log(JSON.stringify(score, null, 2));
      break;

    case 'search':
      if (!args[1]) {
        console.error('Usage: devatlas search <query>');
        process.exit(1);
      }
      await runtime.start();
      const results = runtime.searchCode(args[1]);
      console.log(JSON.stringify(results, null, 2));
      break;

    case 'status':
      const state = runtime.getState();
      console.log(JSON.stringify(state, null, 2));
      break;

    default:
      console.log('DevAtlas CLI');
      console.log('');
      console.log('Commands:');
      console.log('  index          - Index the repository');
      console.log('  watch          - Start in watch mode');
      console.log('  impact <id>    - Analyze impact of a node');
      console.log('  score          - Calculate DevAtlas score');
      console.log('  search <query> - Search codebase');
      console.log('  status         - Show runtime status');
      break;
  }
}

main().catch(console.error);
