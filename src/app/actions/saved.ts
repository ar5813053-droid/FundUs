"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SavedResult = { error?: string; success?: boolean };

export async function unsaveCampaign(campaignId: string): Promise<SavedResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." };

  const { error } = await supabase
    .from("saved_campaigns")
    .delete()
    .eq("user_id", user.id)
    .eq("campaign_id", campaignId);

  if (error) {
    console.error("unsaveCampaign", error.message);
    return { error: "Could not remove saved campaign." };
  }
  revalidatePath("/account/saved");
  return { success: true };
}

export async function saveCampaign(campaignId: string): Promise<SavedResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." };

  const { error } = await supabase.from("saved_campaigns").insert({
    user_id: user.id,
    campaign_id: campaignId,
  });

  if (error) {
    if (error.code === "23505") return { success: true }; // already saved
    console.error("saveCampaign", error.message);
    return { error: "Could not save campaign." };
  }
  revalidatePath("/account/saved");
  return { success: true };
}
