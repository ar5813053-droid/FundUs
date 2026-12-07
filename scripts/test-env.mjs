/**
 * Runs scripts/test-env.ts which imports the production src/lib/supabase/env.ts.
 * Usage: npm run test:env
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const r = spawnSync(
  process.execPath,
  ["--import", "tsx", path.join(root, "scripts/test-env.ts")],
  { cwd: root, encoding: "utf8", env: process.env, stdio: "inherit" }
);
process.exit(r.status ?? 1);
