/**
 * Canonical public app origin for email redirects and absolute links.
 *
 * Production priority:
 * 1. NEXT_PUBLIC_APP_URL when it is a valid non-localhost absolute URL
 * 2. https://fundus-feather-tech.vercel.app
 *
 * Never use VERCEL_URL for auth email redirects (preview/deployment hosts
 * are often missing from the Supabase redirect allowlist).
 * Never emit localhost origins when NODE_ENV is production.
 */

export const CANONICAL_PRODUCTION_ORIGIN = "https://fundus-feather-tech.vercel.app";

export function normalizeOrigin(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const u = new URL(withProtocol);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!u.hostname) return null;
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

export function isLocalhostOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return origin.includes("localhost") || origin.includes("127.0.0.1");
  }
}

/** Pure resolver — used by getAppOrigin and unit tests. */
export function resolveAppOrigin(input: {
  nodeEnv?: string | null;
  appUrl?: string | null;
}): string {
  const fromEnv = normalizeOrigin(input.appUrl ?? undefined);
  const production = input.nodeEnv === "production";

  if (production) {
    if (fromEnv && !isLocalhostOrigin(fromEnv)) {
      return fromEnv;
    }
    return CANONICAL_PRODUCTION_ORIGIN;
  }

  if (fromEnv) return fromEnv;
  return "http://localhost:3000";
}

export function getAppOrigin(): string {
  return resolveAppOrigin({
    nodeEnv: process.env.NODE_ENV,
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
  });
}

export function getAuthCallbackUrl(nextPath = "/account"): string {
  const next =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/account";
  return `${getAppOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;
}

export function getPasswordResetRedirectUrl(): string {
  return getAuthCallbackUrl("/reset-password");
}

/** Build callback URL for a given origin (tests / explicit callers). */
export function buildAuthCallbackUrl(origin: string, nextPath = "/account"): string {
  const next =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/account";
  return `${origin.replace(/\/+$/, "")}/auth/callback?next=${encodeURIComponent(next)}`;
}
