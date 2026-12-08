"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type AdminCampaignResult = { error?: string; success?: boolean };

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, error: "Sign in required." as const, user: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const role = (profile as { role?: string } | null)?.role;
  if (role !== "admin") {
    return { supabase, error: "You do not have permission to review campaigns." as const, user };
  }
  return { supabase, error: null, user };
}

export async function approveCampaign(campaignId: string): Promise<AdminCampaignResult> {
  if (!campaignId) return { error: "Invalid campaign." };
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const { data, error } = await supabase
    .from("campaigns")
    .update({ status: "published" })
    .eq("id", campaignId)
    .eq("status", "pending_review")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("approveCampaign", error.message);
    return { error: "Could not approve campaign." };
  }
  if (!data) return { error: "Campaign not found or not pending review." };

  revalidatePath("/explore");
  revalidatePath("/ops-console/review");
  revalidatePath("/admin/review");
  revalidatePath("/admin/campaigns");
  return { success: true };
}

export async function rejectCampaign(
  campaignId: string,
  reason: string
): Promise<AdminCampaignResult> {
  if (!campaignId) return { error: "Invalid campaign." };
  const note = reason.trim();
  if (note.length < 3) return { error: "A rejection reason is required." };

  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const { data, error } = await supabase
    .from("campaigns")
    .update({ status: "rejected" })
    .eq("id", campaignId)
    .eq("status", "pending_review")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("rejectCampaign", error.message);
    return { error: "Could not reject campaign." };
  }
  if (!data) return { error: "Campaign not found or not pending review." };

  // Optional: store reason if a column exists — ignored if not
  try {
    await supabase.from("campaign_review_notes").insert({
      campaign_id: campaignId,
      note,
      decision: "rejected",
    });
  } catch {
    /* table may not exist */
  }

  revalidatePath("/ops-console/review");
  revalidatePath("/admin/review");
  revalidatePath("/admin/campaigns");
  return { success: true };
}

export type PendingCampaignRow = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  goal_amount: number;
  currency: string;
  created_at: string;
};

export async function listPendingReviewCampaigns(): Promise<{
  campaigns: PendingCampaignRow[];
  error?: string;
}> {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { campaigns: [], error: authError };

  const { data, error } = await supabase
    .from("campaigns")
    .select("id, title, slug, summary, category, goal_amount, currency, created_at")
    .eq("status", "pending_review")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("listPendingReviewCampaigns", error.message);
    return { campaigns: [], error: "Could not load pending campaigns." };
  }

  return {
    campaigns: ((data ?? []) as PendingCampaignRow[]).map((c) => ({
      ...c,
      goal_amount: Number(c.goal_amount),
    })),
  };
}
