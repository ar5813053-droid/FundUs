"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/data/campaigns";
import {
  BUCKET_CAMPAIGN_MEDIA,
  IMAGE_EXTS,
  VIDEO_EXTS,
  safeFileExtension,
  sanitizeStorageSegment,
  validateCampaignMediaFile,
} from "@/lib/storage";
import { toDbCampaignStatus } from "@/lib/status-map";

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

function logUnexpected(context: string, err: unknown) {
  if (err instanceof Error) {
    console.error(context, { name: err.name, message: err.message });
    return;
  }
  console.error(context, err);
}

/** Collect uploadable blobs from FormData (File or Blob from the Server Actions boundary). */
function getUploadFiles(formData: FormData, key: string): File[] {
  const out: File[] = [];
  for (const entry of formData.getAll(key)) {
    if (typeof entry === "string") continue;
    // Server Actions may surface uploads as File (preferred) or Blob
    if (typeof File !== "undefined" && entry instanceof File) {
      if (entry.size > 0) out.push(entry);
      continue;
    }
    if (entry instanceof Blob && entry.size > 0) {
      const blob = entry as Blob;
      out.push(
        new File([blob], "upload.bin", {
          type: blob.type || "application/octet-stream",
        })
      );
    }
  }
  return out;
}

export type ActionResult = {
  error?: string;
  success?: boolean;
  campaignId?: string;
  slug?: string;
  warnings?: string[];
};

export async function createCampaign(formData: FormData): Promise<ActionResult> {
  try {
    let supabase;
    try {
      supabase = await createClient();
    } catch (err) {
      logUnexpected("createCampaign createClient", err);
      return {
        error: "Campaign service is temporarily unavailable. Please try again later.",
      };
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) {
      logSupabaseError("createCampaign getUser", userError);
    }
    if (!user) return { error: "Sign in required." };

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

    if (!title || title.length > 200) return { error: "Valid title is required." };
    if (!category) return { error: "Category is required." };
    if (!shortDescription || shortDescription.length > 500) {
      return { error: "Short description is required." };
    }
    if (!story) return { error: "Campaign story is required." };
    if (!Number.isFinite(goal) || goal <= 0) return { error: "Goal must be greater than zero." };
    if (!currency || currency.length < 3 || currency.length > 3) {
      return { error: "A valid 3-letter currency code is required." };
    }
    if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) {
      return { error: "A valid country is required." };
    }
    if (!providerName || !method || !recipientDisplayName) {
      return { error: "Payment provider, method, and recipient name are required." };
    }
    if (!paymentLink && !instructions) {
      return { error: "Provide a payment link or payment instructions." };
    }
    if (paymentLink && !/^https?:\/\//i.test(paymentLink)) {
      return { error: "Payment link must start with http:// or https://." };
    }

    const mediaFiles = getUploadFiles(formData, "media");
    for (const file of mediaFiles) {
      const invalid = validateCampaignMediaFile(file);
      if (invalid) return { error: `Media "${file.name}": ${invalid}` };
    }

    const qrFiles = getUploadFiles(formData, "qr");
    const qr = qrFiles[0] ?? null;
    if (qr) {
      const invalid = validateCampaignMediaFile(qr);
      if (invalid) return { error: `QR image: ${invalid}` };
      if (!qr.type.startsWith("image/")) return { error: "QR code must be an image." };
    }

    const status = submitForReview ? toDbCampaignStatus("pending") : toDbCampaignStatus("draft");
    if (submitForReview && status !== "pending_review") {
      return { error: "Internal status mapping error." };
    }
    if (!submitForReview && status !== "draft") {
      return { error: "Internal status mapping error." };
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
      return { error: "Could not create campaign. Please try again." };
    }

    const campaignId = (campaign as { id: string; slug: string }).id;
    const campaignSlug = (campaign as { id: string; slug: string }).slug;
    const warnings: string[] = [];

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
      const { error: rollbackErr } = await supabase
        .from("campaigns")
        .delete()
        .eq("id", campaignId)
        .eq("creator_id", user.id);
      if (rollbackErr) {
        logSupabaseError("createCampaign rollback delete", rollbackErr);
      }
      return {
        error: "Campaign was not saved because payment method setup failed. Please try again.",
      };
    }

    let order = 0;
    for (const file of mediaFiles) {
      const allowed = file.type.startsWith("video/") ? VIDEO_EXTS : IMAGE_EXTS;
      const ext = safeFileExtension(file.name, allowed);
      if (!ext) {
        warnings.push(`Skipped media ${file.name}: bad extension`);
        continue;
      }
      const path = `${sanitizeStorageSegment(user.id)}/${sanitizeStorageSegment(campaignId)}/${order}-${Date.now()}.${ext}`;
      try {
        const { error: upErr } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
          upsert: false,
          contentType: file.type || undefined,
        });
        if (upErr) {
          logSupabaseError(`createCampaign media upload ${file.name}`, upErr);
          warnings.push(`Media upload failed for ${file.name}`);
          continue;
        }
      } catch (err) {
        logUnexpected(`createCampaign media upload throw ${file.name}`, err);
        warnings.push(`Media upload failed for ${file.name}`);
        continue;
      }

      const { error: mediaRowErr } = await supabase.from("campaign_media").insert({
        campaign_id: campaignId,
        media_type: file.type.startsWith("video/") ? "video" : "image",
        storage_path: path,
        sort_order: order,
      });
      if (mediaRowErr) {
        logSupabaseError(`createCampaign media row ${file.name}`, mediaRowErr);
        await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove([path]);
        warnings.push(`Media record failed for ${file.name}`);
        continue;
      }
      order += 1;
    }

    if (qr) {
      const ext = safeFileExtension(qr.name, IMAGE_EXTS) ?? "png";
      const path = `${sanitizeStorageSegment(user.id)}/${sanitizeStorageSegment(campaignId)}/qr-${Date.now()}.${ext}`;
      try {
        const { error: qrErr } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, qr, {
          contentType: qr.type || "image/png",
        });
        if (qrErr) {
          logSupabaseError("createCampaign QR upload", qrErr);
          warnings.push("QR code upload failed");
        } else {
          const { error: qrUpdateErr } = await supabase
            .from("campaign_payment_methods")
            .update({ qr_storage_path: path })
            .eq("campaign_id", campaignId);
          if (qrUpdateErr) {
            logSupabaseError("createCampaign QR attach", qrUpdateErr);
            warnings.push("QR uploaded but could not attach to payment method");
          }
        }
      } catch (err) {
        logUnexpected("createCampaign QR upload throw", err);
        warnings.push("QR code upload failed");
      }
    }

    if (mediaFiles.length > 0 && order === 0) {
      warnings.push(
        ...(warnings.length ? [] : ["All media uploads failed"]),
        "Campaign was created with payment details, but no media was attached. You can add media later or contact support."
      );
    }

    try {
      revalidatePath("/explore");
      revalidatePath("/account");
      revalidatePath(`/campaigns/${campaignSlug}`);
    } catch (err) {
      logUnexpected("createCampaign revalidatePath", err);
    }

    return {
      success: true,
      campaignId,
      slug: campaignSlug,
      warnings: warnings.length ? warnings : undefined,
    };
  } catch (err) {
    logUnexpected("createCampaign top-level", err);
    return { error: "Could not create campaign. Please try again." };
  }
}
