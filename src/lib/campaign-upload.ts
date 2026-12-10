"use client";

import { createClient } from "@/lib/supabase/client";
import {
  BUCKET_CAMPAIGN_MEDIA,
  IMAGE_EXTS,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  VIDEO_EXTS,
  formatBytes,
  safeFileExtension,
  sanitizeStorageSegment,
  validateCampaignMediaFile,
} from "@/lib/storage";

export type UploadedMediaRef = {
  path: string;
  mediaType: "image" | "video";
  sortOrder: number;
};

export type UploadProgress = {
  fileName: string;
  percent: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
};

function isVideoFile(file: File): boolean {
  return (
    file.type.startsWith("video/") ||
    VIDEO_EXTS.has((file.name.split(".").pop() || "").toLowerCase())
  );
}

/**
 * Upload campaign media to public Supabase Storage bucket `campaign-media`.
 * Paths: {userId}/{campaignId}/{order}-{ts}.{ext}
 */
export async function uploadCampaignMediaFiles(
  userId: string,
  campaignId: string,
  files: File[],
  onProgress?: (items: UploadProgress[]) => void
): Promise<{ media: UploadedMediaRef[]; warnings: string[] }> {
  const supabase = createClient();
  const warnings: string[] = [];
  const media: UploadedMediaRef[] = [];
  let order = 0;

  const progress: UploadProgress[] = files.map((f) => ({
    fileName: f.name,
    percent: 0,
    status: "pending" as const,
  }));
  onProgress?.(progress.map((p) => ({ ...p })));

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const invalid = validateCampaignMediaFile(file);
    if (invalid) {
      warnings.push(`Skipped ${file.name}: ${invalid}`);
      progress[i] = { fileName: file.name, percent: 0, status: "error", error: invalid };
      onProgress?.(progress.map((p) => ({ ...p })));
      continue;
    }

    const video = isVideoFile(file);
    const allowed = video ? VIDEO_EXTS : IMAGE_EXTS;
    const ext = safeFileExtension(file.name, allowed);
    if (!ext) {
      const msg = video ? "Videos must be MP4 or WebM." : "Unsupported image extension.";
      warnings.push(`Skipped ${file.name}: ${msg}`);
      progress[i] = { fileName: file.name, percent: 0, status: "error", error: msg };
      onProgress?.(progress.map((p) => ({ ...p })));
      continue;
    }

    const path = `${sanitizeStorageSegment(userId)}/${sanitizeStorageSegment(campaignId)}/${order}-${Date.now()}.${ext}`;
    progress[i] = { fileName: file.name, percent: 10, status: "uploading" };
    onProgress?.(progress.map((p) => ({ ...p })));

    const { error } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
      upsert: false,
      contentType: file.type || (video ? "video/mp4" : "image/jpeg"),
    });

    if (error) {
      console.error("supabase media upload", { name: file.name, message: error.message });
      warnings.push(`Media upload failed for ${file.name}`);
      progress[i] = {
        fileName: file.name,
        percent: 0,
        status: "error",
        error: error.message || "Upload failed",
      };
      onProgress?.(progress.map((p) => ({ ...p })));
      continue;
    }

    media.push({
      path,
      mediaType: video ? "video" : "image",
      sortOrder: order,
    });
    order += 1;
    progress[i] = { fileName: file.name, percent: 100, status: "done" };
    onProgress?.(progress.map((p) => ({ ...p })));
  }

  return { media, warnings };
}

export async function uploadCampaignQrFile(
  userId: string,
  campaignId: string,
  file: File
): Promise<{ path?: string; warning?: string }> {
  const invalid = validateCampaignMediaFile(file);
  if (invalid) return { warning: `QR image: ${invalid}` };
  if (isVideoFile(file) || file.type.startsWith("video/")) {
    return { warning: "QR code must be an image." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      warning: `QR image must be ${formatBytes(MAX_IMAGE_BYTES)} or smaller.`,
    };
  }

  const ext = safeFileExtension(file.name, IMAGE_EXTS) ?? "png";
  const path = `${sanitizeStorageSegment(userId)}/${sanitizeStorageSegment(campaignId)}/qr-${Date.now()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
    contentType: file.type || "image/png",
  });
  if (error) {
    console.error("supabase QR upload", { message: error.message });
    return { warning: "QR code upload failed" };
  }
  return { path };
}

export async function removeStoragePaths(paths: string[]): Promise<void> {
  if (!paths.length) return;
  try {
    const supabase = createClient();
    await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove(paths);
  } catch (err) {
    console.error("cleanup storage paths", err instanceof Error ? err.message : err);
  }
}

export { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, formatBytes };
