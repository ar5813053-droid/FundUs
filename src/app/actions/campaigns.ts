"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/data/campaigns";
import { BUCKET_CAMPAIGN_MEDIA, validateCampaignMediaFile } from "@/lib/storage";
import { toDbCampaignStatus } from "@/lib/status-map";

export type ActionResult = { error?: string; success?: boolean; campaignId?: string; slug?: string };

export async function createCampaign(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." };

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const shortDescription = String(formData.get("shortDescription") ?? "").trim();
  const story = String(formData.get("story") ?? "").trim();
  const goal = Number(formData.get("goal"));
  const currency = String(formData.get("currency") ?? "USD").trim();
  const countryCode = String(formData.get("country") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const beneficiaryName = String(formData.get("beneficiaryName") ?? "").trim();
  const organizerName = String(formData.get("organizerName") ?? "").trim();
  const providerName = String(formData.get("providerName") ?? "").trim();
  const method = String(formData.get("method") ?? "").trim();
  const recipientDisplayName = String(formData.get("recipientDisplayName") ?? "").trim();
  const paymentLink = String(formData.get("paymentLink") ?? "").trim() || null;
  const instructions = String(formData.get("instructions") ?? "").trim() || null;
  const submitForReview = formData.get("submitForReview") === "true";

  if (!title || !category || !shortDescription || !story || !goal || goal <= 0) {
    return { error: "Title, category, description, story, and a positive goal are required." };
  }
  if (!providerName || !method || !recipientDisplayName) {
    return { error: "Payment provider, method, and recipient name are required." };
  }

  const baseSlug = slugify(title);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;
  const status = submitForReview ? toDbCampaignStatus("pending") : toDbCampaignStatus("draft");

  const { data: campaign, error } = await supabase
    .from("campaigns")
    .insert({
      organizer_id: user.id,
      slug,
      title,
      short_description: shortDescription,
      story,
      category,
      goal,
      currency,
      country_code: countryCode || null,
      location: location || organizerName || null,
      beneficiary_name: beneficiaryName || null,
      status,
    })
    .select("id, slug")
    .single();

  if (error || !campaign) {
    return { error: error?.message ?? "Failed to create campaign." };
  }

  await supabase.from("campaign_payment_methods").insert({
    campaign_id: campaign.id,
    provider_name: providerName,
    method,
    recipient_display_name: recipientDisplayName,
    payment_link: paymentLink,
    instructions,
  });

  // Media files
  const mediaFiles = formData.getAll("media").filter((f): f is File => f instanceof File && f.size > 0);
  let order = 0;
  for (const file of mediaFiles) {
    const invalid = validateCampaignMediaFile(file);
    if (invalid) continue;
    const ext = file.name.split(".").pop() ?? "bin";
    const path = `${user.id}/${campaign.id}/${order}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
      upsert: false,
    });
    if (upErr) continue;
    await supabase.from("campaign_media").insert({
      campaign_id: campaign.id,
      media_type: file.type.startsWith("video/") ? "video" : "image",
      storage_path: path,
      sort_order: order,
    });
    order += 1;
  }

  // Optional QR on payment method
  const qr = formData.get("qr");
  if (qr instanceof File && qr.size > 0) {
    const path = `${user.id}/${campaign.id}/qr-${Date.now()}.png`;
    const { error: qrErr } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, qr);
    if (!qrErr) {
      await supabase
        .from("campaign_payment_methods")
        .update({ qr_code_path: path })
        .eq("campaign_id", campaign.id);
    }
  }

  revalidatePath("/explore");
  revalidatePath("/account");
  return { success: true, campaignId: campaign.id, slug: campaign.slug };
}
