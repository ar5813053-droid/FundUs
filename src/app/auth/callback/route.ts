import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Only same-origin relative paths: /account, /foo/bar — not //evil or https:// */
function safeNextPath(next: string | null): string {
  if (!next) return "/account";
  const value = next.trim();
  if (!value.startsWith("/")) return "/account";
  if (value.startsWith("//")) return "/account";
  if (value.includes("://")) return "/account";
  if (value.includes("\\")) return "/account";
  // Disallow control characters
  if (/[\x00-\x1f]/.test(value)) return "/account";
  return value;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/sign-in?error=auth_callback`);
}
