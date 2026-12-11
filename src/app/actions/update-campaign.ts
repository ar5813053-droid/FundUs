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
  filterOwnedMediaPathsForCleanup,
  isOwnedCampaignMediaPath,
  pathsEligibleForFailureCleanup,
} from "@/lib/storage";
import { CATEGORIES } from "@/data/campaigns";

export type UpdateCampaignResult = {
  error?: string;
  success?: boolean;
  status?: string;
  warning?: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_GOAL = 1_000_000_000_000;
const MAX_NEW_MEDIA = 8;
const CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

type MediaPathPayload = { path: string; mediaType: "image" | "video" };

type RpcResult = {
  ok?: boolean;
  code?: string;
  message?: string;
  status?: string;
  slug?: string;
  campaign_id?: string;
  current_status?: string;
};


type LinkedMediaLookup =
  | { ok: true; linked: Set<string> }
  | { ok: false; reason: string };

async function loadLinkedMediaPaths(
  supabase: Awaited<ReturnType<typeof createClient>>,
  campaignId: string
): Promise<LinkedMediaLookup> {
  const linked = new Set<string>();

  const { data: mediaRows, error: mediaErr } = await supabase
    .from("campaign_media")
    .select("storage_path")
    .eq("campaign_id", campaignId);
  if (mediaErr) {
    console.error("loadLinkedMediaPaths campaign_media", {
      code: mediaErr.code,
      message: mediaErr.message,
    });
    return { ok: false, reason: "campaign_media_lookup_failed" };
  }
  for (const row of mediaRows ?? []) {
    const path = String((row as { storage_path?: string }).storage_path ?? "").trim();
    if (path) linked.add(path);
  }

  const { data: payRows, error: payErr } = await supabase
    .from("campaign_payment_methods")
    .select("qr_storage_path")
    .eq("campaign_id", campaignId);
  if (payErr) {
    console.error("loadLinkedMediaPaths campaign_payment_methods", {
      code: payErr.code,
      message: payErr.message,
    });
    return { ok: false, reason: "campaign_payment_methods_lookup_failed" };
  }
  for (const row of payRows ?? []) {
    const path = String((row as { qr_storage_path?: string | null }).qr_storage_path ?? "").trim();
    if (path) linked.add(path);
  }

  return { ok: true, linked };
}

/**
 * Fail closed: if linkage lookup fails, do not delete any Storage objects.
 */
async function cleanupNewUploads(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  campaignId: string,
  paths: string[]
) {
  const owned = filterOwnedMediaPathsForCleanup(userId, campaignId, paths);
  if (!owned.length) return;

  const lookup = await loadLinkedMediaPaths(supabase, campaignId);
  if (!lookup.ok) {
    console.error("cleanupNewUploads aborted", { reason: lookup.reason });
    return;
  }

  const toRemove = pathsEligibleForFailureCleanup(owned, lookup.linked);
  if (!toRemove.length) return;

  const { error } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove(toRemove);
  if (error) {
    console.error("cleanupNewUploads", error.message, { count: toRemove.length });
  }
}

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

    if (row.creator_id !== user.id) {
      return { error: "Campaign not found." };
    }

    const expectedStatus = row.status;
    if (!canCreatorEditCampaign(expectedStatus)) {
      return {
        error:
          expectedStatus === "paused"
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
    const qrPathRaw = String(formData.get("qrPath") ?? formData.get("newQrPath") ?? "").trim() || null;
    // Only paths uploaded during THIS request may be deleted on failure.
    const qrUploadedThisRequest = formData.get("qrUploadedThisRequest") === "true";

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

    const nextStatus = statusAfterCreatorEdit(expectedStatus, resubmitForReview);
    if (nextStatus === "published" && expectedStatus !== "published") {
      return { error: "Campaigns cannot be published directly. Submit for review instead." };
    }

    const qrPath =
      qrPathRaw && isOwnedCampaignMediaPath(user.id, campaignId, qrPathRaw)
        ? qrPathRaw
        : null;
    if (qrUploadedThisRequest) {
      if (!qrPathRaw || !qrPath) {
        return { error: "Invalid QR media path." };
      }
    }

    const newPaths = parseNewMediaPaths(newMediaPathsRaw);
    for (const m of newPaths) {
      if (!isOwnedCampaignMediaPath(user.id, campaignId, m.path)) {
        return { error: "Invalid media path." };
      }
    }

    // Atomic campaign + payment update (single DB transaction via RPC).
    // Does not fall back to sequential writes if the RPC is missing (avoids split payment/campaign updates).
    const { data: rpcData, error: rpcErr } = await supabase.rpc(
      "creator_update_campaign_and_payment",
      {
        p_campaign_id: campaignId,
        p_expected_status: expectedStatus,
        p_next_status: nextStatus,
        p_title: title,
        p_summary: shortDescription,
        p_description: story,
        p_category: category,
        p_goal_amount: goal,
        p_currency: currency,
        p_country_code: countryCode || null,
        p_location: location,
        p_beneficiary_name: beneficiaryName,
        p_provider: providerName,
        p_method_label: method,
        p_recipient_name: recipientDisplayName,
        p_payment_link: paymentLink,
        p_payment_instructions: instructions,
        p_qr_storage_path: qrUploadedThisRequest ? qrPath : null,
      }
    );

    let finalStatus = nextStatus;
    let finalSlug = row.slug;

    // Media from newMediaPaths JSON is always request-scoped (uploaded just before this action).
    // QR is only request-scoped when the client sets qrUploadedThisRequest=true.
    const newUploadPaths = newPaths.map((m) => m.path);
    if (qrPath && qrUploadedThisRequest) {
      newUploadPaths.push(qrPath);
    }

    if (rpcErr) {
      // No sequential payment→campaign fallback: that caused split writes under races.
      await cleanupNewUploads(supabase, user.id, campaignId, newUploadPaths);
      if (
        /function .* does not exist|Could not find the function/i.test(rpcErr.message) ||
        rpcErr.code === "PGRST202"
      ) {
        console.error(
          "updateCampaign RPC unavailable — refusing sequential write to avoid payment/campaign split",
          rpcErr.message
        );
        return {
          error:
            "Campaign update service is not fully configured. Please try again later or contact support.",
        };
      }
      console.error("updateCampaign RPC", rpcErr.message);
      if (/publish|administrator|creator_id|suspended|completed/i.test(rpcErr.message)) {
        return { error: "This change is not allowed for your account." };
      }
      if (/campaign_update_conflict|moderator while you were editing/i.test(rpcErr.message)) {
        return {
          error:
            "This campaign was updated by a moderator while you were editing. Refresh the page and try again.",
        };
      }
      if (/payment_update_failed|payment_insert_failed/i.test(rpcErr.message)) {
        return { error: "Could not save payment details. Campaign was not changed." };
      }
      return { error: "Could not save campaign changes." };
    }

    const result = (rpcData ?? {}) as RpcResult;
    if (!result.ok) {
      await cleanupNewUploads(supabase, user.id, campaignId, newUploadPaths);
      return {
        error: result.message || "Could not save campaign changes.",
      };
    }
    finalStatus = (result.status as DbCampaignStatus) || nextStatus;
    finalSlug = result.slug || row.slug;

    // Media metadata only (after successful atomic core update). Existing media never deleted.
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

    let linkedAfterLookup = await loadLinkedMediaPaths(supabase, campaignId);
    let mediaFailures = 0;
    for (const m of newPaths) {
      if (linkedAfterLookup.ok && linkedAfterLookup.linked.has(m.path)) {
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
        mediaFailures += 1;
        // Fresh lookup after insert error: avoid deleting a path that actually committed
        const freshLookup = await loadLinkedMediaPaths(supabase, campaignId);
        if (!freshLookup.ok) {
          console.error("updateCampaign media cleanup skipped", {
            reason: freshLookup.reason,
          });
        } else if (
          !freshLookup.linked.has(m.path) &&
          isOwnedCampaignMediaPath(user.id, campaignId, m.path)
        ) {
          await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove([m.path]);
        }
        // Keep in-memory snapshot in sync when lookup succeeds
        if (freshLookup.ok) {
          linkedAfterLookup = freshLookup;
        }
      } else {
        if (linkedAfterLookup.ok) {
          linkedAfterLookup.linked.add(m.path);
        }
        nextOrder += 1;
      }
    }

    revalidatePath("/account/campaigns");
    revalidatePath(`/account/campaigns/${campaignId}/edit`);
    revalidatePath(`/campaigns/${finalSlug}`);
    revalidatePath("/explore");
    revalidatePath("/account");

    if (mediaFailures > 0) {
      return {
        success: true,
        status: finalStatus,
        warning:
          "Campaign details were saved, but some new media could not be linked. You can retry uploading media.",
      };
    }

    return { success: true, status: finalStatus };
  } catch (err) {
    console.error("updateCampaign top-level", err instanceof Error ? err.message : err);
    return { error: "Could not save campaign changes." };
  }
}
