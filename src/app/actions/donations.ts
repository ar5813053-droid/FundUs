"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { BUCKET_DONATION_RECEIPTS, validateReceiptFile } from "@/lib/storage";

export type DonationActionResult = { error?: string; success?: boolean; donationId?: string };

export async function submitDonationProof(formData: FormData): Promise<DonationActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const campaignId = String(formData.get("campaignId") ?? "");
  const campaignSlug = String(formData.get("campaignSlug") ?? "");
  const donorName = String(formData.get("name") ?? "").trim();
  const donorEmail = String(formData.get("email") ?? "").trim();
  const transactionReference = String(formData.get("txid") ?? "").trim();
  const amount = Number(formData.get("amount"));
  const currency = String(formData.get("currency") ?? "").trim();
  const paymentDate = String(formData.get("date") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim() || null;

  if (!campaignId || !donorName || !donorEmail || !transactionReference) {
    return { error: "Name, email, campaign, and transaction reference are required." };
  }
  if (!amount || amount <= 0) return { error: "Amount must be greater than zero." };
  if (!paymentDate) return { error: "Payment date is required." };

  let receiptPath: string | null = null;
  const receipt = formData.get("receipt");
  if (receipt instanceof File && receipt.size > 0) {
    const invalid = validateReceiptFile(receipt);
    if (invalid) return { error: invalid };
    const ext = receipt.name.split(".").pop() ?? "bin";
    const path = `${user?.id ?? "anon"}/${campaignId}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from(BUCKET_DONATION_RECEIPTS)
      .upload(path, receipt, { upsert: false });
    if (upErr) return { error: `Receipt upload failed: ${upErr.message}` };
    receiptPath = path;
  }

  const { data, error } = await supabase
    .from("donations")
    .insert({
      campaign_id: campaignId,
      donor_id: user?.id ?? null,
      donor_name: donorName,
      donor_email: donorEmail,
      amount,
      currency,
      transaction_reference: transactionReference,
      payment_date: paymentDate,
      message,
      receipt_path: receiptPath,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    if (error.message.toLowerCase().includes("duplicate") || error.code === "23505") {
      return { error: "This transaction reference was already submitted." };
    }
    return { error: error.message };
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

  const donationId = String(formData.get("donationId") ?? "");
  const status = String(formData.get("status") ?? "") as "verified" | "rejected";
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!donationId || (status !== "verified" && status !== "rejected")) {
    return { error: "Invalid verification request." };
  }

  const { error } = await supabase.rpc("verify_donation", {
    p_donation_id: donationId,
    p_status: status,
    p_note: note,
  });

  if (error) return { error: error.message };

  revalidatePath("/creator/donations");
  revalidatePath("/ops-console/donations");
  revalidatePath("/explore");
  return { success: true };
}
