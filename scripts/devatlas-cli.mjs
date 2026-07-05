#!/usr/bin/env node

import {
  RuntimeLoop,
  gitStatus,
  gitDiff,
  gitCommit,
  gitPush,
  generateCommitMessage,
} from "../packages/engine/dist/index.mjs";

const args = process.argv.slice(2);
const force = args.includes("--force");
const filteredArgs = args.filter((a) => a !== "--force");
const command = filteredArgs[0];

const config = {
  rootDir: process.cwd(),
  dataDir: ".devatlas",
  sourceDirs: ["apps", "packages"],
  extensions: [".ts", ".tsx", ".js", ".jsx"],
  watchMode: command === "watch",
  indexOnStart: true,
  force,
};

const runtime = new RuntimeLoop(config);

async function main() {
  switch (command) {
    case "index":
      console.log(
        force ? "Running forced full index..." : "Running incremental index...",
      );
      const stats = await runtime.indexRepository();
      console.log(
        `\nResults: ${stats.changed} changed, ${stats.unchanged} unchanged, ${stats.added} new, ${stats.removed} removed (${stats.duration}ms)`,
      );
      break;

    case "watch":
      console.log("Starting in watch mode...");
      await runtime.start();
      break;

    case "impact":
      if (!filteredArgs[1]) {
        console.error("Usage: devatlas impact <nodeId>");
        process.exit(1);
      }
      await runtime.start();
      const impact = runtime.queryImpact(filteredArgs[1]);
      console.log(JSON.stringify(impact, null, 2));
      break;

    case "score":
      await runtime.start();
      const score = runtime.queryScore();
      console.log(JSON.stringify(score, null, 2));
      break;

    case "search":
      if (!filteredArgs[1]) {
        console.error("Usage: devatlas search <query>");
        process.exit(1);
      }
      await runtime.start();
      const results = runtime.searchCode(filteredArgs[1]);
      console.log(JSON.stringify(results, null, 2));
      break;

    case "status":
      const gitState = gitStatus();
      const state = runtime.getState();
      console.log("Git Status:");
      console.log(JSON.stringify(gitState, null, 2));
      console.log("\nRuntime Status:");
      console.log(JSON.stringify(state, null, 2));
      break;

    case "diff":
      const diff = gitDiff();
      console.log(JSON.stringify(diff, null, 2));
      break;

    case "commit":
      const message = filteredArgs[1] || generateCommitMessage(gitDiff().files);
      const commitResult = gitCommit(message);
      console.log(JSON.stringify(commitResult, null, 2));
      break;

    case "push":
      const pushResult = gitPush();
      console.log(JSON.stringify(pushResult, null, 2));
      break;

    default:
      console.log("DevAtlas CLI");
      console.log("");
      console.log("Commands:");
      console.log(
        "  index          - Index the repository (incremental by default)",
      );
      console.log("  index --force  - Force full re-index");
      console.log("  watch          - Start in watch mode");
      console.log("  impact <id>    - Analyze impact of a node");
      console.log("  score          - Calculate DevAtlas score");
      console.log("  search <query> - Search codebase");
      console.log("  status         - Show runtime + git status");
      console.log("  diff           - Show git diff");
      console.log("  commit [msg]   - Auto-commit changes");
      console.log("  push           - Push current branch");
      break;
  }
}

main().catch(console.error);
