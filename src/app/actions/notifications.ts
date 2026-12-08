"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type NotifResult = { error?: string; success?: boolean };

export async function saveNotificationPreferences(formData: FormData): Promise<NotifResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." };

  const row = {
    user_id: user.id,
    campaign_updates: formData.get("campaign_updates") === "on",
    donation_receipts: formData.get("donation_receipts") === "on",
    product_announcements: formData.get("product_announcements") === "on",
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("notification_preferences").upsert(row, {
    onConflict: "user_id",
  });
  if (error) {
    console.error("notification_preferences", error.message);
    return {
      error:
        "Could not save preferences. Ensure the notification_preferences table exists in Supabase.",
    };
  }
  revalidatePath("/account/notifications");
  return { success: true };
}
