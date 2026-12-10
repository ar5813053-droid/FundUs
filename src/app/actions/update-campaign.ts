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
import { CATEGORIES } from "@/data/campaigns";

export type UpdateCampaignResult = {
  error?: string;
  success?: boolean;
  status?: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_GOAL = 1_000_000_000_000;
const MAX_NEW_MEDIA = 8;
const CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

type MediaPathPayload = { path: string; mediaType: "image" | "video" };

function parseNewMediaPaths(raw: string): MediaPathPayload[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const out: MediaPathPayload[] = [];
  for (const item of parsed.slice(0, MAX_NEW_MEDIA)) {
    if (!item || typeof item !== "object") continue;
    const path = String((item as { path?: unknown }).path ?? "").trim();
    const mediaTypeRaw = String((item as { mediaType?: unknown }).mediaType ?? "").trim();
    if (!path || path.includes("..") || path.startsWith("/")) continue;
    const mediaType = mediaTypeRaw === "video" ? "video" : "image";
    out.push({ path, mediaType });
  }
  return out;
}

export async function updateCampaign(formData: FormData): Promise<UpdateCampaignResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required." };

    const campaignId = String(formData.get("campaignId") ?? "").trim();
    if (!campaignId || !UUID_RE.test(campaignId)) {
      return { error: "Invalid campaign." };
    }

    const { data: existing, error: loadErr } = await supabase
      .from("campaigns")
      .select("id, slug, status, creator_id")
      .eq("id", campaignId)
      .eq("creator_id", user.id)
      .maybeSingle();

    if (loadErr) {
      console.error("updateCampaign load", loadErr.message);
      return { error: "Could not load campaign." };
    }
    if (!existing) {
      return { error: "Campaign not found." };
    }

    const row = existing as {
      id: string;
      slug: string;
      status: DbCampaignStatus;
      creator_id: string;
    };

    // Defense in depth: never accept a mismatched creator from the client
    if (row.creator_id !== user.id) {
      return { error: "Campaign not found." };
    }

    const currentStatus = row.status;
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
    const qrPathRaw = String(formData.get("qrPath") ?? "").trim() || null;

    if (!title || title.length > 200) return { error: "Valid title is required." };
    if (!category || !CATEGORY_IDS.has(category)) {
      return { error: "Select a valid category." };
    }
    if (!shortDescription || shortDescription.length > 500) {
      return { error: "Short description is required." };
    }
    if (!story || story.length > 50_000) return { error: "Campaign story is required." };
    if (!Number.isFinite(goal) || goal <= 0 || goal > MAX_GOAL) {
      return { error: "Goal must be greater than zero." };
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      return { error: "A valid 3-letter currency code is required." };
    }
    if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) {
      return { error: "Invalid country." };
    }
    if (!providerName || providerName.length > 200) {
      return { error: "Payment provider is required." };
    }
    if (!method || method.length > 200) return { error: "Payment method is required." };
    if (!recipientDisplayName || recipientDisplayName.length > 200) {
      return { error: "Recipient display name is required." };
    }
    if (!paymentLink && !instructions) {
      return { error: "Provide a payment link or payment instructions." };
    }
    if (paymentLink && !/^https?:\/\//i.test(paymentLink)) {
      return { error: "Payment link must start with http:// or https://." };
    }
    if (paymentLink && paymentLink.length > 2000) {
      return { error: "Payment link is too long." };
    }
    if (instructions && instructions.length > 5000) {
      return { error: "Payment instructions are too long." };
    }

    // Status transitions: never auto-publish; pending stays pending unless admin changes it
    const nextStatus = statusAfterCreatorEdit(currentStatus, resubmitForReview);
    if (nextStatus === "published" && currentStatus !== "published") {
      return { error: "Campaigns cannot be published directly. Submit for review instead." };
    }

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

    const { data: payRows } = await supabase
      .from("campaign_payment_methods")
      .select("id, is_active")
      .eq("campaign_id", campaignId);

    const qrPath =
      qrPathRaw && isOwnedCampaignMediaPath(user.id, campaignId, qrPathRaw)
        ? qrPathRaw
        : null;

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
          ...(qrPath ? { qr_storage_path: qrPath } : {}),
        })
        .eq("id", (active as { id: string }).id)
        .eq("campaign_id", campaignId);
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
        qr_storage_path: qrPath,
        is_active: true,
      });
      if (payIns) {
        console.error("updateCampaign payment insert", payIns.message);
        return { error: "Campaign saved but payment details could not be added." };
      }
    }

    const newPaths = parseNewMediaPaths(newMediaPathsRaw);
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
      if (!isOwnedCampaignMediaPath(user.id, campaignId, m.path)) {
        continue;
      }
      const { error: mediaErr } = await supabase.from("campaign_media").insert({
        campaign_id: campaignId,
        media_type: m.mediaType,
        storage_path: m.path,
        sort_order: nextOrder,
      });
      if (mediaErr) {
        console.error("updateCampaign media", mediaErr.message);
        await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove([m.path]);
      } else {
        nextOrder += 1;
      }
    }

    const slug = row.slug;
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
