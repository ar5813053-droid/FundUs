import { cloudflareImageDeliveryUrl, getCloudflareEnv } from "./env";

export type DirectImageUpload = {
  imageId: string;
  uploadURL: string;
  deliveryUrl: string;
};

type CfResult<T> = {
  success: boolean;
  errors?: Array<{ code?: number; message?: string }>;
  result?: T;
};

/** Create a one-time Cloudflare Images direct creator upload URL. */
export async function createImageDirectUpload(): Promise<DirectImageUpload> {
  const env = getCloudflareEnv();
  if (!env) {
    throw new Error("Cloudflare Images is not configured.");
  }

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.accountId}/images/v2/direct_upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiToken}`,
        // requireSignedURLs false for public campaign delivery
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requireSignedURLs: false,
        metadata: { app: "fundus" },
      }),
    }
  );

  const json = (await res.json()) as CfResult<{ id: string; uploadURL: string }>;
  if (!res.ok || !json.success || !json.result?.id || !json.result.uploadURL) {
    const msg = json.errors?.[0]?.message || `HTTP ${res.status}`;
    console.error("cloudflare images direct_upload failed", { status: res.status, msg });
    throw new Error("Could not create image upload URL.");
  }

  return {
    imageId: json.result.id,
    uploadURL: json.result.uploadURL,
    deliveryUrl: cloudflareImageDeliveryUrl(json.result.id),
  };
}

/** Verify an image exists in the account (ownership of the CF account). */
export async function verifyCloudflareImage(imageId: string): Promise<boolean> {
  const env = getCloudflareEnv();
  if (!env || !imageId || imageId.includes("/")) return false;

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.accountId}/images/v1/${encodeURIComponent(imageId)}`,
    {
      headers: { Authorization: `Bearer ${env.apiToken}` },
      method: "GET",
    }
  );
  if (!res.ok) return false;
  const json = (await res.json()) as CfResult<{ id?: string }>;
  return Boolean(json.success && json.result?.id === imageId);
}
