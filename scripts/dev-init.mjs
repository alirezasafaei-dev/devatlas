#!/usr/bin/env node

import { execSync } from "child_process";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_PATH = resolve(ROOT, ".env");

function run(label, cmd) {
  console.log(`\n▶ ${label}`);
  try {
    execSync(cmd, { cwd: ROOT, stdio: "inherit", shell: true });
  } catch {
    console.error(`  ✗ failed`);
    process.exit(1);
  }
}

console.log("DevAtlas Local Dev Init\n");

// 1. Ensure .env has essential vars uncommented
if (!existsSync(ENV_PATH)) {
  console.log("  Creating .env from scratch...");
  const vars = [
    "NODE_ENV=development",
    "PORT=3001",
    "APP_BASE_URL=http://localhost:3001",
    "DATABASE_URL=postgresql://devatlas:devatlas@localhost:5432/devatlas?schema=public",
    "CORS_ORIGIN=http://localhost:3000",
    "NEXT_PUBLIC_SITE_URL=http://localhost:3000",
    "NEXT_PUBLIC_API_BASE_URL=http://localhost:3001",
  ];
  writeFileSync(ENV_PATH, vars.join("\n") + "\n", "utf-8");
  console.log("  ✓ .env created with default localhost values");
} else {
  const content = readFileSync(ENV_PATH, "utf-8");
  const needsFix =
    !content.includes("DATABASE_URL=") || !content.includes("APP_BASE_URL=");
  if (needsFix) {
    console.log("  ⚠  .env exists but may be missing essential vars.");
    console.log(`     Check ${ENV_PATH} for DATABASE_URL, APP_BASE_URL.`);
  } else {
    console.log("  ✓ .env looks good");
  }
}

// 2. Install dependencies
run("Install dependencies", "pnpm install");

// 3. Build shared packages
run("Build types package", "pnpm --filter @devatlas/types build");
run("Build engine package", "pnpm --filter @devatlas/engine build");
run("Build api-client package", "pnpm --filter @devatlas/api-client build");
run("Build ui package", "pnpm --filter @devatlas/ui build");

// 4. Typecheck
run("Typecheck API", "pnpm typecheck:api");
run("Typecheck Web", "pnpm typecheck:web");

// 5. Run tests
run("Run API tests", "pnpm test:api");
run("Run Web tests", "pnpm test:web");

console.log("\n✓ Dev environment ready!");
console.log(
  "  Start Postgres:  docker compose -f infra/docker/docker-compose.yml up postgres -d",
);
console.log("  Start API:       pnpm dev:api");
console.log("  Start Web:       pnpm dev:web");
console.log("  Open:           http://localhost:3000");
