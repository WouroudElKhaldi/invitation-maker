// Runs every browser test in tests/e2e one after another and prints a summary.
// The site must be running (npm run build && npm run start). Usage: npm run test:e2e [name...]
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";

const dir = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "e2e");
const only = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mjs") && f !== "helpers.mjs" && (!only.length || only.some((o) => f.includes(o)))).sort();
const results = [];
for (const f of files) {
  console.log(`\n▶ ${f}`);
  const r = spawnSync(process.execPath, [path.join(dir, f)], { stdio: "inherit" });
  results.push([f, r.status === 0]);
}
console.log("\nSummary");
for (const [f, good] of results) console.log(`  ${good ? "ok  " : "FAIL"} ${f}`);
process.exitCode = results.every(([, g]) => g) ? 0 : 1;
