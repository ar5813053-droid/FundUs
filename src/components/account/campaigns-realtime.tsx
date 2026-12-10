"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Subscribe to the current user's campaign rows so status/content changes
 * refresh the list without a full manual reload.
 * `public.campaigns` is expected in the supabase_realtime publication.
 */
export function CampaignsRealtime({ userId }: { userId: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!userId) return;

    // Only accept UUID-shaped ids from the server page
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        userId
      )
    ) {
      return;
    }

    let cancelled = false;
    const supabase = createClient();
    const channel = supabase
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
          if (!cancelled) router.refresh();
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error("campaigns realtime channel issue", status);
        }
      });

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [userId, router]);

  return null;
}
