"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  BUCKET_DONATION_RECEIPTS,
  RECEIPT_EXTS,
  safeFileExtension,
  sanitizeStorageSegment,
  validateReceiptFile,
} from "@/lib/storage";

export type DonationActionResult = { error?: string; success?: boolean; donationId?: string };

/**
 * Receipt uploads require an authenticated session so Storage RLS can scope
 * objects under the donor's user id. Anonymous proof-without-file is not supported
 * for private receipts — sign in first.
 */
export async function submitDonationProof(formData: FormData): Promise<DonationActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error:
        "Sign in is required to submit donation proof and upload a receipt. Private receipt storage is limited to authenticated donors.",
    };
  }

  const campaignId = String(formData.get("campaignId") ?? "").trim();
  const campaignSlug = String(formData.get("campaignSlug") ?? "").trim();
  const donorName = String(formData.get("name") ?? "").trim();
  const donorEmail = String(formData.get("email") ?? "").trim();
  const transactionReference = String(formData.get("txid") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const currency = String(formData.get("currency") ?? "").trim();
  const paymentDate = String(formData.get("date") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim() || null;

  if (!campaignId || !/^[0-9a-f-]{36}$/i.test(campaignId) && campaignId.length < 8) {
    // Allow demo string ids in non-uuid environments but reject empty/path-like
    if (!campaignId || campaignId.includes("/") || campaignId.includes("..")) {
      return { error: "Invalid campaign." };
    }
  }
  if (!donorName || donorName.length > 200) return { error: "Valid name is required." };
  if (!donorEmail || !donorEmail.includes("@") || donorEmail.length > 320) {
    return { error: "Valid email is required." };
  }
  if (!transactionReference || transactionReference.length > 200) {
    return { error: "Transaction reference is required." };
  }
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Amount must be greater than zero." };
  if (!currency || currency.length > 8) return { error: "Currency is required." };
  if (!paymentDate || !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
    return { error: "Valid payment date is required (YYYY-MM-DD)." };
  }

  const receipt = formData.get("receipt");
  let receiptPath: string | null = null;
  let uploadedPath: string | null = null;

  if (receipt instanceof File && receipt.size > 0) {
    const invalid = validateReceiptFile(receipt);
    if (invalid) return { error: invalid };

    const ext = safeFileExtension(receipt.name, RECEIPT_EXTS);
    if (!ext) return { error: "Unsupported receipt file extension." };

    const path = `${sanitizeStorageSegment(user.id)}/${sanitizeStorageSegment(campaignId)}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from(BUCKET_DONATION_RECEIPTS)
      .upload(path, receipt, {
        upsert: false,
        contentType: receipt.type,
      });

    if (upErr) {
      console.error("donation receipt upload failed", upErr.message);
      return { error: "Could not upload receipt. Please try again with a smaller image or PDF." };
    }
    uploadedPath = path;
    receiptPath = path;
  }

  const { data, error } = await supabase
    .from("donations")
    .insert({
      campaign_id: campaignId,
      donor_id: user.id,
      donor_name: donorName,
      donor_email: donorEmail,
      amount,
      currency,
      transaction_reference: transactionReference,
      payment_date: paymentDate,
      message,
      receipt_storage_path: receiptPath,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    // Compensating cleanup for orphaned receipt object
    if (uploadedPath) {
      await supabase.storage.from(BUCKET_DONATION_RECEIPTS).remove([uploadedPath]);
    }
    if (error.message.toLowerCase().includes("duplicate") || error.code === "23505") {
      return { error: "This transaction reference was already submitted." };
    }
    return { error: "Could not save donation proof. Please try again." };
  }

  revalidatePath(`/campaigns/${campaignSlug}`);
  revalidatePath("/account/donations");
  return { success: true, donationId: data.id };
}

export async function verifyDonationAction(formData: FormData): Promise<DonationActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in required." };

  const donationId = String(formData.get("donationId") ?? "").trim();
  const status = String(formData.get("status") ?? "") as "verified" | "rejected";
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!donationId || (status !== "verified" && status !== "rejected")) {
    return { error: "Invalid verification request." };
  }

  // Authorization is enforced by RLS + verify_donation RPC (creator of campaign or admin).
  const { error } = await supabase.rpc("verify_donation", {
    p_donation_id: donationId,
    p_status: status,
    p_note: note,
  });

  if (error) {
    return { error: "Verification failed. You may not have permission for this donation." };
  }

  revalidatePath("/creator/donations");
  revalidatePath("/ops-console/donations");
  revalidatePath("/explore");
  return { success: true };
}
