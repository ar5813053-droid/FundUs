"use client";

import { createClient } from "@/lib/supabase/client";
import {
  BUCKET_CAMPAIGN_MEDIA,
  IMAGE_EXTS,
  VIDEO_EXTS,
  safeFileExtension,
  sanitizeStorageSegment,
  validateCampaignMediaFile,
} from "@/lib/storage";

export type UploadedMediaRef = {
  path: string;
  mediaType: "image" | "video";
  sortOrder: number;
};

function isPathOwnedByUser(path: string, userId: string): boolean {
  const prefix = `${sanitizeStorageSegment(userId)}/`;
  return path.startsWith(prefix) && !path.includes("..");
}

/** Upload campaign media from the browser using the user session (Storage RLS). */
export async function uploadCampaignMediaFiles(
  userId: string,
  campaignId: string,
  files: File[]
): Promise<{ media: UploadedMediaRef[]; warnings: string[] }> {
  const supabase = createClient();
  const warnings: string[] = [];
  const media: UploadedMediaRef[] = [];
  let order = 0;

  for (const file of files) {
    const invalid = validateCampaignMediaFile(file);
    if (invalid) {
      warnings.push(`Skipped ${file.name}: ${invalid}`);
      continue;
    }
    const allowed = file.type.startsWith("video/") ? VIDEO_EXTS : IMAGE_EXTS;
    const ext = safeFileExtension(file.name, allowed);
    if (!ext) {
      warnings.push(`Skipped ${file.name}: bad extension`);
      continue;
    }
    const path = `${sanitizeStorageSegment(userId)}/${sanitizeStorageSegment(campaignId)}/${order}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) {
      console.error("client media upload", { message: error.message, name: file.name });
      warnings.push(`Media upload failed for ${file.name}`);
      continue;
    }
    if (!isPathOwnedByUser(path, userId)) {
      warnings.push(`Media path rejected for ${file.name}`);
      continue;
    }
    media.push({
      path,
      mediaType: file.type.startsWith("video/") ? "video" : "image",
      sortOrder: order,
    });
    order += 1;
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
  if (!file.type.startsWith("image/")) return { warning: "QR code must be an image." };

  const ext = safeFileExtension(file.name, IMAGE_EXTS) ?? "png";
  const path = `${sanitizeStorageSegment(userId)}/${sanitizeStorageSegment(campaignId)}/qr-${Date.now()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).upload(path, file, {
    contentType: file.type || "image/png",
  });
  if (error) {
    console.error("client QR upload", { message: error.message });
    return { warning: "QR code upload failed" };
  }
  return { path };
}

export async function removeStoragePaths(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  try {
    const supabase = createClient();
    await supabase.storage.from(BUCKET_CAMPAIGN_MEDIA).remove(paths);
  } catch (err) {
    console.error("cleanup storage paths", err instanceof Error ? err.message : err);
  }
}
