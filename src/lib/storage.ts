export const BUCKET_CAMPAIGN_MEDIA = "campaign-media";
export const BUCKET_DONATION_RECEIPTS = "donation-receipts";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const RECEIPT_TYPES = new Set([...IMAGE_TYPES, "application/pdf"]);
const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
const RECEIPT_EXTS = new Set([...IMAGE_EXTS, "pdf"]);
const VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

export function safeFileExtension(filename: string, allowed: Set<string>): string | null {
  const base = filename.split(/[/\\]/).pop() ?? "";
  const parts = base.toLowerCase().split(".");
  if (parts.length < 2) return null;
  const ext = parts.pop()!;
  if (!allowed.has(ext)) return null;
  if (base.includes("..")) return null;
  return ext;
}

export function sanitizeStorageSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "x";
}

export function validateCampaignMediaFile(file: File): string | null {
  if (file.type.startsWith("video/")) {
    const ext = safeFileExtension(file.name, VIDEO_EXTS);
    if (!ext) return "Unsupported video file type.";
    if (file.size > MAX_VIDEO_BYTES) return "Video must be 50MB or smaller.";
    return null;
  }
  if (!IMAGE_TYPES.has(file.type)) return "Only images or videos are allowed.";
  const ext = safeFileExtension(file.name, IMAGE_EXTS);
  if (!ext) return "Unsupported image file extension.";
  if (file.size > MAX_IMAGE_BYTES) return "Image must be 5MB or smaller.";
  return null;
}

export function validateReceiptFile(file: File): string | null {
  if (!RECEIPT_TYPES.has(file.type)) return "Receipt must be an image or PDF.";
  const ext = safeFileExtension(file.name, RECEIPT_EXTS);
  if (!ext) return "Unsupported receipt file extension.";
  if (file.size > MAX_RECEIPT_BYTES) return "Receipt must be 8MB or smaller.";
  return null;
}

export function publicMediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return path;
  return `${base}/storage/v1/object/public/${BUCKET_CAMPAIGN_MEDIA}/${path}`;
}

export { IMAGE_EXTS, RECEIPT_EXTS, VIDEO_EXTS };
