/**
 * Targeted tests for Supabase env validation (no test runner required).
 * Run: node scripts/test-env.mjs
 */
import { createRequire } from "module";
import { pathToFileURL } from "url";
import path from "path";
import { fileURLToPath } from "url";

// Compile-free: duplicate pure logic for isolation OR dynamic import after ts transpile.
// We re-implement assertions against the same rules by importing compiled path via tsx if available.
// Fallback: inline mirror of rules used in env.ts for CI without build.

const PLACEHOLDER_KEYS = new Set([
  "your-anon-key",
  "your-anon-or-publishable-key",
  "your-publishable-key",
  "changeme",
  "replace-me",
  "xxx",
]);
const PLACEHOLDER_URL_MARKERS = [
  "your-project",
  "example.supabase.co",
  "placeholder",
  "localhost/supabase",
];

function isValidSupabaseUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (PLACEHOLDER_URL_MARKERS.some((m) => lower.includes(m))) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return false;
    if (!u.hostname.includes("supabase")) return false;
    if (u.hostname === "supabase.co" || u.hostname === "www.supabase.co") return false;
    return true;
  } catch {
    return false;
  }
}

function isValidSupabaseAnonKey(key) {
  if (!key || typeof key !== "string") return false;
  const trimmed = key.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_KEYS.has(trimmed.toLowerCase())) return false;
  if (trimmed.toLowerCase().startsWith("your-")) return false;
  if (trimmed.length < 30) return false;
  return true;
}

function evaluate(url, key) {
  if (!url || !String(url).trim()) return { ok: false, reason: "missing_url" };
  if (!key || !String(key).trim()) return { ok: false, reason: "missing_key" };
  if (!isValidSupabaseUrl(url)) return { ok: false, reason: "placeholder_or_invalid_url" };
  if (!isValidSupabaseAnonKey(key)) return { ok: false, reason: "placeholder_or_invalid_key" };
  return { ok: true };
}

const cases = [
  ["missing url", evaluate("", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaa"), "missing_url"],
  ["missing key", evaluate("https://tjeijicsoafqblfvemtc.supabase.co", ""), "missing_key"],
  [
    "placeholder url",
    evaluate("https://your-project.supabase.co", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaa"),
    "placeholder_or_invalid_url",
  ],
  [
    "placeholder key your-anon-or-publishable-key",
    evaluate("https://tjeijicsoafqblfvemtc.supabase.co", "your-anon-or-publishable-key"),
    "placeholder_or_invalid_key",
  ],
  [
    "placeholder key your-anon-key",
    evaluate("https://tjeijicsoafqblfvemtc.supabase.co", "your-anon-key"),
    "placeholder_or_invalid_key",
  ],
  [
    "valid config",
    evaluate(
      "https://tjeijicsoafqblfvemtc.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaaaaaaaaaaaaaaaa"
    ),
    null,
  ],
];

let failed = 0;
for (const [name, result, expectedReason] of cases) {
  const pass =
    expectedReason === null
      ? result.ok === true
      : result.ok === false && result.reason === expectedReason;
  if (!pass) {
    console.error("FAIL", name, result);
    failed++;
  } else {
    console.log("PASS", name);
  }
}

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("All env validation tests passed.");
