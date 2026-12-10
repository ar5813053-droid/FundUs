"use client";

import { createCampaignMediaDirectUpload } from "@/app/actions/media-upload";
import { validateCampaignMediaFile } from "@/lib/storage";

export type UploadedMediaRef = {
  /** Stored in campaign_media.storage_path (cfimg:… / cfstream:…). */
  path: string;
  mediaType: "image" | "video";
  sortOrder: number;
  externalId?: string;
  deliveryUrl?: string;
  /** Stream may still be processing after upload. */
  processing?: boolean;
};

async function uploadImageToCloudflare(
  file: File,
  uploadURL: string
): Promise<{ ok: boolean; message?: string }> {
  const body = new FormData();
  body.append("file", file);
  try {
    const res = await fetch(uploadURL, { method: "POST", body });
    if (!res.ok) {
      return { ok: false, message: `Image upload failed (${res.status})` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Image upload failed",
    };
  }
}

async function uploadVideoToCloudflare(
  file: File,
  uploadURL: string
): Promise<{ ok: boolean; message?: string }> {
  // Stream direct creator upload: multipart field "file" on the one-time URL.
  // (Large files may use tus against the same endpoint in future.)
  try {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(uploadURL, { method: "POST", body });
    if (!res.ok) {
      return { ok: false, message: `Video upload failed (${res.status})` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Video upload failed",
    };
  }
}

/**
 * Upload campaign media via Cloudflare Images (images) and Stream (videos).
 * Does not use Supabase Storage for binary media.
 */
export async function uploadCampaignMediaFiles(
  _userId: string,
  _campaignId: string,
  files: File[]
): Promise<{ media: UploadedMediaRef[]; warnings: string[] }> {
  const warnings: string[] = [];
  const media: UploadedMediaRef[] = [];
  let order = 0;

  for (const file of files) {
    const invalid = validateCampaignMediaFile(file);
    if (invalid) {
      warnings.push(`Skipped ${file.name}: ${invalid}`);
      continue;
    }

    const kind = file.type.startsWith("video/") ? "video" : "image";
    const ticket = await createCampaignMediaDirectUpload({ kind });
    if (ticket.error || !ticket.uploadURL || !ticket.storageRef) {
      warnings.push(
        `Upload not available for ${file.name}${ticket.requestId ? ` (Ref: ${ticket.requestId})` : ""}: ${ticket.error || "missing upload URL"}`
      );
      continue;
    }

    const result =
      kind === "video"
        ? await uploadVideoToCloudflare(file, ticket.uploadURL)
        : await uploadImageToCloudflare(file, ticket.uploadURL);

    if (!result.ok) {
      console.error("cloudflare media upload", { name: file.name, message: result.message });
      warnings.push(`Media upload failed for ${file.name}`);
      continue;
    }

    media.push({
      path: ticket.storageRef,
      mediaType: kind,
      sortOrder: order,
      externalId: ticket.externalId,
      deliveryUrl: ticket.deliveryUrl,
      processing: kind === "video",
    });
    order += 1;
  }

  return { media, warnings };
}

export async function uploadCampaignQrFile(
  _userId: string,
  _campaignId: string,
  file: File
): Promise<{ path?: string; warning?: string }> {
  const invalid = validateCampaignMediaFile(file);
  if (invalid) return { warning: `QR image: ${invalid}` };
  if (!file.type.startsWith("image/")) return { warning: "QR code must be an image." };

  const ticket = await createCampaignMediaDirectUpload({ kind: "image" });
  if (ticket.error || !ticket.uploadURL || !ticket.storageRef) {
    return {
      warning: ticket.error || "QR upload is not configured.",
    };
  }

  const result = await uploadImageToCloudflare(file, ticket.uploadURL);
  if (!result.ok) return { warning: result.message || "QR code upload failed" };

  return { path: ticket.storageRef };
}

/** No-op for Cloudflare-managed objects (cleanup is account-side if needed). */
export async function removeStoragePaths(paths: string[]): Promise<void> {
  // Cloudflare-managed assets are not deleted from the browser.
  void paths;
}
