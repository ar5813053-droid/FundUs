import { resolveMediaUrl } from "@/lib/media-url";

export const BUCKET_CAMPAIGN_MEDIA = "campaign-media";
export const BUCKET_DONATION_RECEIPTS = "donation-receipts";

/** Application limits (bucket allows up to 50 MiB for campaign-media). */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MiB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MiB
export const MAX_RECEIPT_BYTES = 8 * 1024 * 1024; // 8 MiB

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
const RECEIPT_TYPES = new Set([...IMAGE_TYPES, "application/pdf"]);
const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif"]);
const RECEIPT_EXTS = new Set([...IMAGE_EXTS, "pdf"]);
const VIDEO_EXTS = new Set(["mp4", "webm"]);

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

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateCampaignMediaFile(file: File): string | null {
  const isVideo =
    file.type.startsWith("video/") ||
    VIDEO_EXTS.has((file.name.split(".").pop() || "").toLowerCase());

  if (isVideo) {
    const ext = safeFileExtension(file.name, VIDEO_EXTS);
    if (!ext) return "Videos must be MP4 or WebM.";
    if (file.type && !VIDEO_TYPES.has(file.type) && !file.type.startsWith("video/")) {
      return "Unsupported video format. Use MP4 or WebM.";
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return `Video must be ${formatBytes(MAX_VIDEO_BYTES)} or smaller (selected ${formatBytes(file.size)}).`;
    }
    return null;
  }

  const ext = safeFileExtension(file.name, IMAGE_EXTS);
  if (!ext) return "Images must be JPG, PNG, WebP, or GIF.";
  if (file.type && !IMAGE_TYPES.has(file.type)) {
    return "Unsupported image format. Use JPG, PNG, WebP, or GIF.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image must be ${formatBytes(MAX_IMAGE_BYTES)} or smaller (selected ${formatBytes(file.size)}).`;
  }
  return null;
}

export function validateReceiptFile(file: File): string | null {
  if (file.type && !RECEIPT_TYPES.has(file.type)) {
    const ext = safeFileExtension(file.name, RECEIPT_EXTS);
    if (!ext) return "Receipt must be an image or PDF.";
  }
  const ext = safeFileExtension(file.name, RECEIPT_EXTS);
  if (!ext) return "Unsupported receipt file extension.";
  if (file.size > MAX_RECEIPT_BYTES) {
    return `Receipt must be ${formatBytes(MAX_RECEIPT_BYTES)} or smaller.`;
  }
  return null;
}

export function publicMediaUrl(path: string): string {
  return resolveMediaUrl(path);
}

export function isOwnedCampaignMediaPath(userId: string, campaignId: string, path: string): boolean {
  if (!path || path.includes("..") || path.startsWith("/") || path.endsWith("/")) return false;
  const prefix = `${sanitizeStorageSegment(userId)}/${sanitizeStorageSegment(campaignId)}/`;
  if (!path.startsWith(prefix)) return false;
  const rest = path.slice(prefix.length);
  // Require a non-empty single-segment filename (no nested traversal)
  if (!rest || rest.includes("/")) return false;
  return true;
}

/** Paths uploaded in this request that are safe to remove on failure. */
export function filterOwnedMediaPathsForCleanup(
  userId: string,
  campaignId: string,
  paths: string[]
): string[] {
  const unique = Array.from(new Set(paths.map((p) => p.trim()).filter(Boolean)));
  return unique.filter((p) => isOwnedCampaignMediaPath(userId, campaignId, p));
}

/**
 * Exclude paths already linked in DB so failure cleanup never removes existing media/QR.
 */
export function pathsEligibleForFailureCleanup(
  ownedCandidates: string[],
  linkedStoragePaths: Iterable<string>
): string[] {
  const linked = new Set(
    Array.from(linkedStoragePaths)
      .map((p) => p.trim())
      .filter(Boolean)
  );
  return ownedCandidates.filter((p) => !linked.has(p));
}

export { IMAGE_EXTS, RECEIPT_EXTS, VIDEO_EXTS, IMAGE_TYPES, VIDEO_TYPES };
