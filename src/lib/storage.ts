export const BUCKET_CAMPAIGN_MEDIA = "campaign-media";
export const BUCKET_DONATION_RECEIPTS = "donation-receipts";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const RECEIPT_TYPES = [...IMAGE_TYPES, "application/pdf"];

export function validateCampaignMediaFile(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type) && !file.type.startsWith("video/")) {
    return "Only images or videos are allowed.";
  }
  if (file.size > MAX_IMAGE_BYTES && file.type.startsWith("image/")) {
    return "Image must be 5MB or smaller.";
  }
  if (file.size > 50 * 1024 * 1024) {
    return "Video must be 50MB or smaller.";
  }
  return null;
}

export function validateReceiptFile(file: File): string | null {
  if (!RECEIPT_TYPES.includes(file.type)) {
    return "Receipt must be an image or PDF.";
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    return "Receipt must be 8MB or smaller.";
  }
  return null;
}

export function publicMediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return path;
  return `${base}/storage/v1/object/public/${BUCKET_CAMPAIGN_MEDIA}/${path}`;
}
