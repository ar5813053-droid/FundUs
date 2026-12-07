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

/**
 * Accept only:
 * - https://<project-ref>.supabase.co
 * - https://<project-ref>.supabase.in (regional)
 * Optional explicit allowlist for known custom domains via SUPABASE_CUSTOM_HOSTS
 * (comma-separated hostnames), e.g. db.example.com
 */
export function isValidSupabaseUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (PLACEHOLDER_URL_MARKERS.some((m) => lower.includes(m))) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "https:") return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();

    // Standard Supabase project hosts: <ref>.supabase.co or <ref>.supabase.in
    const standard =
      /^[a-z0-9-]+\.supabase\.co$/.test(host) ||
      /^[a-z0-9-]+\.supabase\.in$/.test(host);
    if (standard) {
      // Reject bare/marketing hosts
      if (host === "supabase.co" || host === "www.supabase.co") return false;
      if (host === "supabase.in" || host === "www.supabase.in") return false;
      return true;
    }

    const custom = (process.env.SUPABASE_CUSTOM_HOSTS ?? "")
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    if (custom.includes(host)) return true;

    return false;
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
