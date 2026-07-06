import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("dist/", import.meta.url).pathname;
const banner = '"use client";\n';

function processDir(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      processDir(full);
    } else if (
      (full.endsWith(".mjs") || full.endsWith(".js")) &&
      !full.endsWith(".d.mjs") &&
      !full.endsWith(".d.ts")
    ) {
      const code = readFileSync(full, "utf8");
      if (!code.startsWith(banner)) {
        writeFileSync(full, banner + code);
      }
    }
  }
}

processDir(dist);
