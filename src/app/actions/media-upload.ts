"use server";

import { createClient } from "@/lib/supabase/server";
import { hasCloudflareEnv } from "@/lib/cloudflare/env";
import { createImageDirectUpload } from "@/lib/cloudflare/images";
import { createStreamDirectUpload } from "@/lib/cloudflare/stream";
import { encodeCfImageRef, encodeCfStreamRef } from "@/lib/media-url";

export type DirectUploadResult = {
  error?: string;
  requestId?: string;
  kind?: "image" | "video";
  /** One-time Cloudflare upload endpoint (do not log publicly). */
  uploadURL?: string;
  /** Opaque storage reference stored in Supabase after successful upload. */
  storageRef?: string;
  externalId?: string;
  deliveryUrl?: string;
};

function requestId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `media-${Date.now()}`;
}

/**
 * Issue a one-time Cloudflare direct-upload URL for the authenticated user.
 * API tokens never leave the server.
 */
export async function createCampaignMediaDirectUpload(input: {
  kind: "image" | "video";
}): Promise<DirectUploadResult> {
  const rid = requestId();

  if (!hasCloudflareEnv()) {
    return {
      error:
        "Media uploads are not configured. Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, and CLOUDFLARE_IMAGES_HASH.",
      requestId: rid,
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Sign in required.", requestId: rid };

    if (input.kind === "image") {
      const created = await createImageDirectUpload();
      console.info("media_direct_upload_image", { requestId: rid, userId: user.id });
      return {
        requestId: rid,
        kind: "image",
        uploadURL: created.uploadURL,
        externalId: created.imageId,
        storageRef: encodeCfImageRef(created.imageId),
        deliveryUrl: created.deliveryUrl,
      };
    }

    const created = await createStreamDirectUpload();
    console.info("media_direct_upload_video", { requestId: rid, userId: user.id });
    return {
      requestId: rid,
      kind: "video",
      uploadURL: created.uploadURL,
      externalId: created.uid,
      storageRef: encodeCfStreamRef(created.uid),
      deliveryUrl: created.playbackUrl,
    };
  } catch (err) {
    console.error("createCampaignMediaDirectUpload", {
      requestId: rid,
      message: err instanceof Error ? err.message : String(err),
    });
    return {
      error: "Could not start media upload. Please try again.",
      requestId: rid,
    };
  }
}
