import {
  cloudflareStreamIframeUrl,
  cloudflareStreamPlaybackUrl,
  getCloudflareEnv,
} from "./env";

export type DirectStreamUpload = {
  uid: string;
  uploadURL: string;
  playbackUrl: string;
  iframeUrl: string;
};

type CfResult<T> = {
  success: boolean;
  errors?: Array<{ code?: number; message?: string }>;
  result?: T;
};

/** Create a Cloudflare Stream direct creator upload (supports large files via the returned URL). */
export async function createStreamDirectUpload(
  maxDurationSeconds = 3600
): Promise<DirectStreamUpload> {
  const env = getCloudflareEnv();
  if (!env) {
    throw new Error("Cloudflare Stream is not configured.");
  }

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.accountId}/stream/direct_upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        maxDurationSeconds,
        requireSignedURLs: false,
        meta: { app: "fundus" },
      }),
    }
  );

  const json = (await res.json()) as CfResult<{ uid: string; uploadURL: string }>;
  if (!res.ok || !json.success || !json.result?.uid || !json.result.uploadURL) {
    const msg = json.errors?.[0]?.message || `HTTP ${res.status}`;
    console.error("cloudflare stream direct_upload failed", { status: res.status, msg });
    throw new Error("Could not create video upload URL.");
  }

  const uid = json.result.uid;
  return {
    uid,
    uploadURL: json.result.uploadURL,
    playbackUrl: cloudflareStreamPlaybackUrl(uid),
    iframeUrl: cloudflareStreamIframeUrl(uid),
  };
}

export async function verifyCloudflareStream(uid: string): Promise<{
  ok: boolean;
  ready: boolean;
}> {
  const env = getCloudflareEnv();
  if (!env || !uid || uid.includes("/")) return { ok: false, ready: false };

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.accountId}/stream/${encodeURIComponent(uid)}`,
    {
      headers: { Authorization: `Bearer ${env.apiToken}` },
      method: "GET",
    }
  );
  if (!res.ok) return { ok: false, ready: false };
  const json = (await res.json()) as CfResult<{
    uid?: string;
    readyToStream?: boolean;
    status?: { state?: string };
  }>;
  if (!json.success || json.result?.uid !== uid) return { ok: false, ready: false };
  const ready =
    Boolean(json.result.readyToStream) ||
    json.result.status?.state === "ready";
  return { ok: true, ready };
}
