import {
  evaluateSupabaseEnv,
  isValidSupabaseUrl,
} from "../src/lib/supabase/env";

const cases: [string, ReturnType<typeof evaluateSupabaseEnv>, string | null][] = [
  ["missing url", evaluateSupabaseEnv("", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaaaaaaaaaaaaaaaa"), "missing_url"],
  ["missing key", evaluateSupabaseEnv("https://tjeijicsoafqblfvemtc.supabase.co", ""), "missing_key"],
  [
    "placeholder url",
    evaluateSupabaseEnv(
      "https://your-project.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaaaaaaaaaaaaaaaa"
    ),
    "placeholder_or_invalid_url",
  ],
  [
    "arbitrary host containing supabase",
    evaluateSupabaseEnv(
      "https://evil-supabase.example.com",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaaaaaaaaaaaaaaaa"
    ),
    "placeholder_or_invalid_url",
  ],
  [
    "placeholder key",
    evaluateSupabaseEnv(
      "https://tjeijicsoafqblfvemtc.supabase.co",
      "your-anon-or-publishable-key"
    ),
    "placeholder_or_invalid_key",
  ],
  [
    "valid project url",
    evaluateSupabaseEnv(
      "https://tjeijicsoafqblfvemtc.supabase.co",
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.aaaaaaaaaaaaaaaaaaaa"
    ),
    null,
  ],
];

let failed = 0;
for (const [name, result, expected] of cases) {
  const pass =
    expected === null
      ? result.ok === true
      : result.ok === false && result.reason === expected;
  if (!pass) {
    console.error("FAIL", name, result);
    failed++;
  } else {
    console.log("PASS", name);
  }
}

if (!isValidSupabaseUrl("https://tjeijicsoafqblfvemtc.supabase.co")) {
  console.error("FAIL expected project URL valid");
  failed++;
} else {
  console.log("PASS isValidSupabaseUrl project host");
}

if (failed) {
  process.exit(1);
}
console.log("All env validation tests passed (production env.ts).");
