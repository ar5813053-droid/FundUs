"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  canCreatorEditCampaign,
  statusAfterCreatorEdit,
} from "@/lib/status-map";
import type { DbCampaignStatus } from "@/types/database";
import {
  BUCKET_CAMPAIGN_MEDIA,
  isOwnedCampaignMediaPath,
} from "@/lib/storage";

export type UpdateCampaignResult = {
  error?: string;
  success?: boolean;
  status?: string;
};

export async function updateCampaign(formData: FormData): Promise<UpdateCampaignResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required." };

    const campaignId = String(formData.get("campaignId") ?? "").trim();
    if (!campaignId) return { error: "Invalid campaign." };

    const { data: existing, error: loadErr } = await supabase
      .from("campaigns")
      .select("id, slug, status, creator_id")
      .eq("id", campaignId)
      .eq("creator_id", user.id)
      .maybeSingle();

    if (loadErr || !existing) {
      return { error: "Campaign not found." };
    }

    const currentStatus = (existing as { status: DbCampaignStatus }).status;
    if (!canCreatorEditCampaign(currentStatus)) {
      return {
        error:
          currentStatus === "paused"
            ? "This campaign is suspended and cannot be edited."
            : "This campaign cannot be edited in its current status.",
      };
    }

    const title = String(formData.get("title") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const shortDescription = String(formData.get("shortDescription") ?? "").trim();
    const story = String(formData.get("story") ?? "").trim();
    const goal = Number(formData.get("goal"));
    const currency = String(formData.get("currency") ?? "USD").trim().toUpperCase();
    const countryCode = String(formData.get("country") ?? "").trim().toUpperCase();
    const location = String(formData.get("location") ?? "").trim() || null;
    const beneficiaryName = String(formData.get("beneficiaryName") ?? "").trim() || null;
    const providerName = String(formData.get("providerName") ?? "").trim();
    const method = String(formData.get("method") ?? "").trim();
    const recipientDisplayName = String(formData.get("recipientDisplayName") ?? "").trim();
    const paymentLink = String(formData.get("paymentLink") ?? "").trim() || null;
    const instructions = String(formData.get("instructions") ?? "").trim() || null;
    const resubmitForReview = formData.get("resubmitForReview") === "true";
    const newMediaPathsRaw = String(formData.get("newMediaPaths") ?? "").trim();
    const qrPath = String(formData.get("qrPath") ?? "").trim() || null;

    if (!title || title.length > 200) return { error: "Valid title is required." };
    if (!category) return { error: "Category is required." };
    if (!shortDescription || shortDescription.length > 500) {
      return { error: "Short description is required." };
    }
    if (!story) return { error: "Campaign story is required." };
    if (!Number.isFinite(goal) || goal <= 0) return { error: "Goal must be greater than zero." };
    if (!currency || currency.length !== 3) return { error: "A valid currency is required." };
    if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) return { error: "Invalid country." };
    if (!providerName || !method || !recipientDisplayName) {
      return { error: "Payment provider, method, and recipient name are required." };
    }
    if (!paymentLink && !instructions) {
      return { error: "Provide a payment link or payment instructions." };
    }
    if (paymentLink && !/^https?:\/\//i.test(paymentLink)) {
      return { error: "Payment link must start with http:// or https://." };
    }

    const nextStatus = statusAfterCreatorEdit(currentStatus, resubmitForReview);

    const { error: updErr } = await supabase
      .from("campaigns")
      .update({
        title,
        summary: shortDescription,
        description: story,
        category,
        goal_amount: goal,
        currency,
        country_code: countryCode || null,
        location,
        beneficiary_name: beneficiaryName,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId)
      .eq("creator_id", user.id);

    if (updErr) {
      console.error("updateCampaign", updErr.message);
      return { error: "Could not save campaign changes." };
    }

    // Payment method upsert: update active rows or insert
    const { data: payRows } = await supabase
      .from("campaign_payment_methods")
      .select("id, is_active")
      .eq("campaign_id", campaignId);

    const active = (payRows ?? []).find((p: { is_active?: boolean }) => p.is_active !== false);
    if (active) {
      const { error: payErr } = await supabase
        .from("campaign_payment_methods")
        .update({
          provider: providerName,
          method_label: method,
          recipient_name: recipientDisplayName,
          payment_link: paymentLink,
          payment_instructions: instructions,
          ...(qrPath && isOwnedCampaignMediaPath(user.id, campaignId, qrPath)
            ? { qr_storage_path: qrPath }
            : {}),
        })
        .eq("id", (active as { id: string }).id);
      if (payErr) {
        console.error("updateCampaign payment", payErr.message);
        return { error: "Campaign saved but payment details could not be updated." };
      }
    } else {
      const { error: payIns } = await supabase.from("campaign_payment_methods").insert({
        campaign_id: campaignId,
        provider: providerName,
        method_label: method,
        recipient_name: recipientDisplayName,
        payment_link: paymentLink,
        payment_instructions: instructions,
        qr_storage_path:
          qrPath && isOwnedCampaignMediaPath(user.id, campaignId, qrPath) ? qrPath : null,
        is_active: true,
      });
      if (payIns) {
        console.error("updateCampaign payment insert", payIns.message);
        return { error: "Campaign saved but payment details could not be added." };
      }
    }

    // Attach newly uploaded media paths
    let newPaths: Array<{ path: string; mediaType: "image" | "video"; sortOrder: number }> = [];
    if (newMediaPathsRaw) {
      try {
        newPaths = JSON.parse(newMediaPathsRaw);
      } catch {
        newPaths = [];
      }
    }

    const { data: existingMedia } = await supabase
      .from("campaign_media")
      .select("sort_order")
      .eq("campaign_id", campaignId)
      .order("sort_order", { ascending: false })
      .limit(1);
    let nextOrder =
      existingMedia && existingMedia.length
        ? Number((existingMedia[0] as { sort_order: number }).sort_order) + 1
        : 0;

    for (const m of newPaths) {
      if (!isOwnedCampaignMediaPath(user.id, campaignId, m.path)) continue;
      const { error: mediaErr } = await supabase.from("campaign_media").insert({
        campaign_id: campaignId,
        media_type: m.mediaType === "video" ? "video" : "image",
        storage_path: m.path,
        sort_order: m.sortOrder ?? nextOrder,
      });
      if (mediaErr) {
        console.error("updateCampaign media", mediaErr.message);
        await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove([m.path]);
      } else {
        nextOrder += 1;
      }
    }

    const slug = (existing as { slug: string }).slug;
    revalidatePath("/account/campaigns");
    revalidatePath(`/account/campaigns/${campaignId}/edit`);
    revalidatePath(`/campaigns/${slug}`);
    revalidatePath("/explore");
    revalidatePath("/account");

    return { success: true, status: nextStatus };
  } catch (err) {
    console.error("updateCampaign top-level", err instanceof Error ? err.message : err);
    return { error: "Could not save campaign changes." };
  }
}

