"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

/**
 * Client auth controls for the site header.
 * Subscribes to Supabase session changes so Sign in / My Account update
 * without a full page reload after login, logout, or session recovery.
 */
export function HeaderAuth({ mobile = false }: { mobile?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasSupabaseEnv()) {
      setReady(true);
      return;
    }

    let cancelled = false;
    let subscription: { unsubscribe: () => void } | null = null;

    try {
      const supabase = createClient();

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!cancelled) {
          setUser(session?.user ?? null);
          setReady(true);
        }
      });

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!cancelled) {
          setUser(session?.user ?? null);
          setReady(true);
        }
      });
      subscription = data.subscription;
    } catch {
      if (!cancelled) setReady(true);
    }

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  // Avoid SSR/client mismatch: render neutral placeholder until mounted session is known
  if (!ready) {
    return (
      <div
        className={mobile ? "h-11 w-full rounded-lg bg-background/60" : "h-9 w-24 rounded-md bg-background/60"}
        aria-hidden
      />
    );
  }

  if (user) {
    if (mobile) {
      return (
        <Link href="/account" className="w-full">
          <Button variant="outline" className="w-full">
            <UserIcon className="h-4 w-4" />
            My Account
          </Button>
        </Link>
      );
    }
    return (
      <Link href="/account">
        <Button variant="outline" size="sm">
          <UserIcon className="h-4 w-4" />
          My Account
        </Button>
      </Link>
    );
  }

  if (mobile) {
    return (
      <Link href="/sign-in" className="w-full">
        <Button variant="outline" className="w-full">
          Sign in
        </Button>
      </Link>
    );
  }

  return (
    <Link href="/sign-in">
      <Button variant="outline" size="sm">
        <UserIcon className="h-4 w-4" />
        Sign in
      </Button>
    </Link>
  );
}
