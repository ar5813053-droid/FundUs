"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/data/campaigns";
import { toDbCampaignStatus } from "@/lib/status-map";
import { verifyCloudflareImage } from "@/lib/cloudflare/images";
import { verifyCloudflareStream } from "@/lib/cloudflare/stream";
import {
  isCfImageRef,
  isCfStreamRef,
  parseCfImageId,
  parseCfStreamUid,
} from "@/lib/media-url";

function logSupabaseError(
  context: string,
  error: { message?: string; code?: string; details?: string; hint?: string } | null | undefined
) {
  if (!error) {
    console.error(context, "unknown error");
    return;
  }
  console.error(context, {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });
}

function logStage(requestId: string, stage: string, extra?: Record<string, unknown>) {
  console.info("createCampaign", { requestId, stage, ...extra });
}

function logUnexpected(context: string, err: unknown) {
  if (err instanceof Error) {
    console.error(context, { name: err.name, message: err.message });
    return;
  }
  console.error(context, err);
}

export type ActionResult = {
  error?: string;
  success?: boolean;
  campaignId?: string;
  slug?: string;
  warnings?: string[];
  requestId?: string;
};

export type MediaAttachment = {
  path: string;
  mediaType: "image" | "video";
  sortOrder: number;
};

/**
 * Create campaign + payment method from text fields only.
 * Media is uploaded to Cloudflare; references are attached via attachCampaignMedia.
 */
export async function createCampaign(formData: FormData): Promise<ActionResult> {
  const requestId = String(formData.get("requestId") ?? "").trim() || crypto.randomUUID();

  try {
    logStage(requestId, "request_received");

    let supabase;
    try {
      supabase = await createClient();
    } catch (err) {
      logUnexpected("createCampaign createClient", err);
      return {
        error: "Campaign service is temporarily unavailable. Please try again later.",
        requestId,
      };
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) logSupabaseError("createCampaign getUser", userError);
    if (!user) {
      return { error: "Sign in required.", requestId };
    }
    logStage(requestId, "authentication_success", { userId: user.id });

    const title = String(formData.get("title") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const shortDescription = String(formData.get("shortDescription") ?? "").trim();
    const story = String(formData.get("story") ?? "").trim();
    const goal = Number(formData.get("goal"));
    const currency = String(formData.get("currency") ?? "USD").trim().toUpperCase();
    const countryCode = String(formData.get("country") ?? "").trim().toUpperCase();
    const location = String(formData.get("location") ?? "").trim();
    const beneficiaryName = String(formData.get("beneficiaryName") ?? "").trim();
    const organizerName = String(formData.get("organizerName") ?? "").trim();
    const providerName = String(formData.get("providerName") ?? "").trim();
    const method = String(formData.get("method") ?? "").trim();
    const recipientDisplayName = String(formData.get("recipientDisplayName") ?? "").trim();
    const paymentLink = String(formData.get("paymentLink") ?? "").trim() || null;
    const instructions = String(formData.get("instructions") ?? "").trim() || null;
    const submitForReview = formData.get("submitForReview") === "true";

    if (!title || title.length > 200) return { error: "Valid title is required.", requestId };
    if (!category) return { error: "Category is required.", requestId };
    if (!shortDescription || shortDescription.length > 500) {
      return { error: "Short description is required.", requestId };
    }
    if (!story) return { error: "Campaign story is required.", requestId };
    if (!Number.isFinite(goal) || goal <= 0) {
      return { error: "Goal must be greater than zero.", requestId };
    }
    if (!currency || currency.length !== 3) {
      return { error: "A valid 3-letter currency code is required.", requestId };
    }
    if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) {
      return { error: "A valid country is required.", requestId };
    }
    if (!providerName || !method || !recipientDisplayName) {
      return { error: "Payment provider, method, and recipient name are required.", requestId };
    }
    if (!paymentLink && !instructions) {
      return { error: "Provide a payment link or payment instructions.", requestId };
    }
    if (paymentLink && !/^https?:\/\//i.test(paymentLink)) {
      return { error: "Payment link must start with http:// or https://.", requestId };
    }

    const status = submitForReview ? toDbCampaignStatus("pending") : toDbCampaignStatus("draft");
    if (submitForReview && status !== "pending_review") {
      return { error: "Internal status mapping error.", requestId };
    }
    if (!submitForReview && status !== "draft") {
      return { error: "Internal status mapping error.", requestId };
    }

    const baseSlug = slugify(title);
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const { data: campaign, error } = await supabase
      .from("campaigns")
      .insert({
        creator_id: user.id,
        slug,
        title,
        summary: shortDescription,
        description: story,
        category,
        goal_amount: goal,
        currency,
        country_code: countryCode || null,
        location: location || organizerName || null,
        beneficiary_name: beneficiaryName || null,
        status,
      })
      .select("id, slug")
      .single();

    if (error || !campaign) {
      logSupabaseError("createCampaign insert", error);
      logStage(requestId, "campaign_insert_failure");
      return { error: "Could not create campaign. Please try again.", requestId };
    }

    const campaignId = (campaign as { id: string; slug: string }).id;
    const campaignSlug = (campaign as { id: string; slug: string }).slug;
    logStage(requestId, "campaign_insert_success", { campaignId });

    const { error: payErr } = await supabase.from("campaign_payment_methods").insert({
      campaign_id: campaignId,
      provider: providerName,
      method_label: method,
      recipient_name: recipientDisplayName,
      payment_link: paymentLink,
      payment_instructions: instructions,
      is_active: true,
    });

    if (payErr) {
      logSupabaseError("createCampaign payment_methods insert", payErr);
      logStage(requestId, "payment_insert_failure");
      const { error: rollbackErr } = await supabase
        .from("campaigns")
        .delete()
        .eq("id", campaignId)
        .eq("creator_id", user.id);
      if (rollbackErr) logSupabaseError("createCampaign rollback delete", rollbackErr);
      return {
        error: "Campaign was not saved because payment method setup failed. Please try again.",
        requestId,
      };
    }

    logStage(requestId, "payment_insert_success");

    try {
      revalidatePath("/explore");
      revalidatePath("/account");
      revalidatePath(`/campaigns/${campaignSlug}`);
    } catch (err) {
      logUnexpected("createCampaign revalidatePath", err);
    }

    logStage(requestId, "submission_success");
    return {
      success: true,
      campaignId,
      slug: campaignSlug,
      requestId,
    };
  } catch (err) {
    logUnexpected("createCampaign top-level", err);
    logStage(requestId, "submission_failure");
    return { error: "Could not create campaign. Please try again.", requestId };
  }
}

async function assertValidMediaRef(
  path: string,
  mediaType: "image" | "video"
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (mediaType === "image") {
    if (!isCfImageRef(path)) {
      return { ok: false, reason: "Invalid image reference." };
    }
    const id = parseCfImageId(path);
    if (!id) return { ok: false, reason: "Invalid image id." };
    const exists = await verifyCloudflareImage(id);
    if (!exists) return { ok: false, reason: "Image was not found in Cloudflare." };
    return { ok: true };
  }

  if (!isCfStreamRef(path)) {
    return { ok: false, reason: "Invalid video reference." };
  }
  const uid = parseCfStreamUid(path);
  if (!uid) return { ok: false, reason: "Invalid video id." };
  const verified = await verifyCloudflareStream(uid);
  if (!verified.ok) return { ok: false, reason: "Video was not found in Cloudflare Stream." };
  // Allow linking while processing; UI uses thumbnails when ready.
  return { ok: true };
}

/**
 * Attach Cloudflare media references to a campaign owned by the current user.
 * Rejects non-Cloudflare or unverified ids.
 */
export async function attachCampaignMedia(input: {
  requestId?: string;
  campaignId: string;
  media: MediaAttachment[];
  qrPath?: string | null;
}): Promise<ActionResult> {
  const requestId = input.requestId?.trim() || crypto.randomUUID();
  const warnings: string[] = [];

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required.", requestId };

    const campaignId = String(input.campaignId || "").trim();
    if (!campaignId) return { error: "Invalid campaign.", requestId };

    const { data: owned, error: ownErr } = await supabase
      .from("campaigns")
      .select("id, slug")
      .eq("id", campaignId)
      .eq("creator_id", user.id)
      .maybeSingle();

    if (ownErr || !owned) {
      logSupabaseError("attachCampaignMedia ownership", ownErr);
      return { error: "Campaign not found.", requestId };
    }

    const campaignSlug = (owned as { slug: string }).slug;

    for (const m of input.media ?? []) {
      const check = await assertValidMediaRef(m.path, m.mediaType);
      if (!check.ok) {
        warnings.push(check.reason);
        continue;
      }
      const { error } = await supabase.from("campaign_media").insert({
        campaign_id: campaignId,
        media_type: m.mediaType === "video" ? "video" : "image",
        storage_path: m.path,
        sort_order: m.sortOrder,
      });
      if (error) {
        logSupabaseError("attachCampaignMedia insert", error);
        warnings.push("A media file could not be linked to the campaign.");
      }
    }

    const qrPath = input.qrPath?.trim() || null;
    if (qrPath) {
      const check = await assertValidMediaRef(qrPath, "image");
      if (!check.ok) {
        warnings.push(check.reason);
      } else {
        const { error: qrUpdateErr } = await supabase
          .from("campaign_payment_methods")
          .update({ qr_storage_path: qrPath })
          .eq("campaign_id", campaignId);
        if (qrUpdateErr) {
          logSupabaseError("attachCampaignMedia QR", qrUpdateErr);
          warnings.push("QR uploaded but could not attach to payment method.");
        }
      }
    }

    try {
      revalidatePath("/explore");
      revalidatePath("/account");
      revalidatePath(`/campaigns/${campaignSlug}`);
    } catch (err) {
      logUnexpected("attachCampaignMedia revalidatePath", err);
    }

    return {
      success: true,
      campaignId,
      slug: campaignSlug,
      warnings: warnings.length ? warnings : undefined,
      requestId,
    };
  } catch (err) {
    logUnexpected("attachCampaignMedia top-level", err);
    return { error: "Could not attach media to the campaign.", requestId };
  }
}
