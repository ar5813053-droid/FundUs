/**
 * Canonical public app origin for email redirects and absolute links.
 * Never falls back to localhost when NODE_ENV is production.
 */
export function getAppOrigin(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (fromEnv && !isLocalhostUrl(fromEnv)) {
    return fromEnv;
  }

  // Vercel provides this without protocol
  const vercel = process.env.VERCEL_URL?.trim().replace(/\/$/, "");
  if (vercel) {
    const host = vercel.replace(/^https?:\/\//, "");
    if (!host.includes("localhost")) {
      return `https://${host}`;
    }
  }

  if (process.env.NODE_ENV === "production") {
    // Known production deployment for FundUs
    return "https://fundus-feather-tech.vercel.app";
  }

  if (fromEnv) return fromEnv;
  return "http://localhost:3000";
}

function isLocalhostUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return url.includes("localhost");
  }
}

export function getAuthCallbackUrl(nextPath = "/account"): string {
  const next = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/account";
  return `${getAppOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;
}

export function getPasswordResetRedirectUrl(): string {
  return getAuthCallbackUrl("/reset-password");
}
