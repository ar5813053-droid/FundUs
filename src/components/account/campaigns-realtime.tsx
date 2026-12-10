"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Subscribe to the current user's campaign rows so status/content changes
 * refresh the list without a full manual reload.
 * Requires `campaigns` in the supabase_realtime publication (manual dashboard step if missing).
 */
export function CampaignsRealtime({ userId }: { userId: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!userId) return;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel(`my-campaigns-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "campaigns",
            filter: `creator_id=eq.${userId}`,
          },
          () => {
            router.refresh();
          }
        )
        .subscribe();
    } catch (err) {
      console.error("campaigns realtime", err instanceof Error ? err.message : err);
    }

    return () => {
      if (channel) {
        try {
          const supabase = createClient();
          void supabase.removeChannel(channel);
        } catch {
          /* ignore */
        }
      }
    };
  }, [userId, router]);

  return null;
}
