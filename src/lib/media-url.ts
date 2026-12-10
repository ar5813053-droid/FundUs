/**
 * Resolve stored media references to public delivery URLs.
 * Supports Cloudflare Images/Stream refs and legacy Supabase Storage paths.
 */

const CF_IMG_PREFIX = "cfimg:";
const CF_STREAM_PREFIX = "cfstream:";

export function encodeCfImageRef(imageId: string): string {
  return `${CF_IMG_PREFIX}${imageId}`;
}

export function encodeCfStreamRef(uid: string): string {
  return `${CF_STREAM_PREFIX}${uid}`;
}

export function isCfImageRef(path: string): boolean {
  return path.startsWith(CF_IMG_PREFIX);
}

export function isCfStreamRef(path: string): boolean {
  return path.startsWith(CF_STREAM_PREFIX);
}

export function parseCfImageId(path: string): string | null {
  if (!isCfImageRef(path)) return null;
  const id = path.slice(CF_IMG_PREFIX.length).trim();
  return id && !id.includes("/") ? id : null;
}

export function parseCfStreamUid(path: string): string | null {
  if (!isCfStreamRef(path)) return null;
  const id = path.slice(CF_STREAM_PREFIX.length).trim();
  return id && !id.includes("/") ? id : null;
}

export function resolveMediaUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("https://") || path.startsWith("http://")) return path;

  const imageId = parseCfImageId(path);
  if (imageId) {
    const hash =
      process.env.CLOUDFLARE_IMAGES_HASH?.trim() ||
      process.env.NEXT_PUBLIC_CLOUDFLARE_IMAGES_HASH?.trim() ||
      "";
    if (hash) return `https://imagedelivery.net/${hash}/${imageId}/public`;
  }

  const streamUid = parseCfStreamUid(path);
  if (streamUid) {
    const code =
      process.env.CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
      process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE?.trim() ||
      "";
    if (code) {
      // Thumbnail / poster style URL for cards; players should use Stream embed
      return `https://customer-${code}.cloudflarestream.com/${streamUid}/thumbnails/thumbnail.jpg`;
    }
    return `https://videodelivery.net/${streamUid}/thumbnails/thumbnail.jpg`;
  }

  // Legacy Supabase public object path
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return path;
  return `${base}/storage/v1/object/public/campaign-media/${path}`;
}
