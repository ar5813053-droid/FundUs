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

/** Pure validation — used by hasSupabaseEnv and tests */
export function isValidSupabaseUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (PLACEHOLDER_URL_MARKERS.some((m) => lower.includes(m))) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return false;
    // project-ref.supabase.co or custom domain ending in supabase.co
    if (!u.hostname.includes("supabase")) return false;
    if (u.hostname === "supabase.co" || u.hostname === "www.supabase.co") return false;
    return true;
  } catch {
    return false;
  }
}

export function isValidSupabaseAnonKey(key: string | undefined | null): boolean {
  if (!key || typeof key !== "string") return false;
  const trimmed = key.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_KEYS.has(trimmed.toLowerCase())) return false;
  if (trimmed.toLowerCase().startsWith("your-")) return false;
  // JWT-like anon keys are typically long; publishable keys also exceed placeholders
  if (trimmed.length < 30) return false;
  return true;
}

export function evaluateSupabaseEnv(
  url: string | undefined | null,
  key: string | undefined | null
): { ok: true } | { ok: false; reason: string } {
  if (!url || !String(url).trim()) {
    return { ok: false, reason: "missing_url" };
  }
  if (!key || !String(key).trim()) {
    return { ok: false, reason: "missing_key" };
  }
  if (!isValidSupabaseUrl(url)) {
    return { ok: false, reason: "placeholder_or_invalid_url" };
  }
  if (!isValidSupabaseAnonKey(key)) {
    return { ok: false, reason: "placeholder_or_invalid_key" };
  }
  return { ok: true };
}

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const result = evaluateSupabaseEnv(url, anonKey);
  if (!result.ok) {
    throw new Error(
      "Missing or invalid NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local and set real values from Supabase project settings (anon/publishable key only)."
    );
  }
  return { url: url!.trim(), anonKey: anonKey!.trim() };
}

export function hasSupabaseEnv(): boolean {
  return evaluateSupabaseEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ).ok;
}
