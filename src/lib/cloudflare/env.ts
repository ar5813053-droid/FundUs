/**
 * Server-only Cloudflare credentials.
 * Never import this module from client components.
 */

export type CloudflareEnv = {
  accountId: string;
  apiToken: string;
  imagesHash: string;
  streamCustomerCode: string | null;
};

export function getCloudflareEnv(): CloudflareEnv | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const imagesHash = process.env.CLOUDFLARE_IMAGES_HASH?.trim();
  const streamCustomerCode =
    process.env.CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() || null;

  if (!accountId || !apiToken || !imagesHash) {
    return null;
  }
  if (accountId.length < 8 || apiToken.length < 20) {
    return null;
  }
  return { accountId, apiToken, imagesHash, streamCustomerCode };
}

export function hasCloudflareEnv(): boolean {
  return getCloudflareEnv() !== null;
}

export function cloudflareImageDeliveryUrl(imageId: string, variant = "public"): string {
  const env = getCloudflareEnv();
  const hash =
    env?.imagesHash ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_IMAGES_HASH?.trim() ||
    "";
  if (!hash || !imageId) return "";
  return `https://imagedelivery.net/${hash}/${imageId}/${variant}`;
}

export function cloudflareStreamPlaybackUrl(uid: string): string {
  const code =
    process.env.CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
    "";
  if (code) {
    return `https://customer-${code}.cloudflarestream.com/${uid}/manifest/video.m3u8`;
  }
  // Generic watch URL (iframe/embed still works with uid in many setups)
  return `https://watch.cloudflarestream.com/${uid}`;
}

export function cloudflareStreamIframeUrl(uid: string): string {
  const code =
    process.env.CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
    "";
  if (code) {
    return `https://customer-${code}.cloudflarestream.com/${uid}/iframe`;
  }
  return `https://iframe.videodelivery.net/${uid}`;
}
