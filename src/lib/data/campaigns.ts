import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { isPublicCampaign } from "@/lib/status-map";
import { publicMediaUrl } from "@/lib/storage";
import type { CurrencyCode } from "@/types";
import { DEMO_CAMPAIGNS, getApprovedCampaigns, getCampaignBySlug } from "@/data/campaigns";

export type PublicCampaignView = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  story: string;
  category: string;
  goal: number;
  raised: number;
  currency: CurrencyCode;
  countryCode: string;
  location: string;
  beneficiaryName: string;
  organizerName: string;
  status: string;
  verified: boolean;
  createdAt: string;
  endDate?: string;
  imageUrl: string;
  media: { id: string; type: "image" | "video"; url: string }[];
  payment?: {
    providerName: string;
    paymentLink?: string;
    method: string;
    recipientDisplayName: string;
    qrCodeUrl?: string;
    instructions?: string;
  };
  verifiedDonationCount: number;
};

function fromDemo(c: (typeof DEMO_CAMPAIGNS)[0]): PublicCampaignView {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    shortDescription: c.shortDescription,
    story: c.story,
    category: c.category,
    goal: c.goal,
    raised: c.raised,
    currency: c.currency,
    countryCode: c.countryCode,
    location: c.location,
    beneficiaryName: c.beneficiaryName,
    organizerName: c.organizerName,
    status: c.status,
    verified: c.verified,
    createdAt: c.createdAt,
    endDate: c.endDate,
    imageUrl: c.imageUrl,
    media: c.media.map((m) => ({ id: m.id, type: m.type, url: m.url })),
    payment: c.payment
      ? {
          providerName: c.payment.providerName,
          paymentLink: c.payment.paymentLink,
          method: c.payment.method,
          recipientDisplayName: c.payment.recipientDisplayName,
          qrCodeUrl: c.payment.qrCodeUrl,
          instructions: c.payment.instructions,
        }
      : undefined,
    verifiedDonationCount: c.verifiedDonationCount,
  };
}

type CampaignRow = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  story: string;
  category: string;
  goal: number | string;
  currency: string;
  country_code?: string | null;
  location?: string | null;
  beneficiary_name?: string | null;
  status: string;
  identity_verified?: boolean;
  created_at: string;
  end_date?: string | null;
  campaign_media?: Array<{
    id: string;
    media_type: "image" | "video";
    storage_path: string;
    sort_order: number;
  }>;
  campaign_payment_methods?:
    | {
        provider_name: string;
        payment_link?: string | null;
        method: string;
        recipient_display_name: string;
        qr_code_path?: string | null;
        instructions?: string | null;
      }
    | Array<{
        provider_name: string;
        payment_link?: string | null;
        method: string;
        recipient_display_name: string;
        qr_code_path?: string | null;
        instructions?: string | null;
      }>;
};


export async function listPublishedCampaigns(): Promise<PublicCampaignView[]> {
  if (!hasSupabaseEnv()) {
    return getApprovedCampaigns().map(fromDemo);
  }

  try {
    const supabase = await createClient();
    const { data: rows, error } = await supabase
      .from("campaigns")
      .select(
        `
      id, slug, title, short_description, story, category, goal, currency,
      country_code, location, beneficiary_name, status, identity_verified,
      created_at, end_date, organizer_id,
      campaign_media ( id, media_type, storage_path, sort_order ),
      campaign_payment_methods ( provider_name, payment_link, method, recipient_display_name, qr_code_path, instructions )
    `
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("listPublishedCampaigns", error.message);
      throw new Error("Unable to load campaigns from the database.");
    }

    const rowList = (rows ?? []) as CampaignRow[];
    const ids = rowList.map((r) => r.id);
    const totals = await fetchTotals(ids);
    return rowList.map((r) => mapCampaign(r, totals.get(r.id)));
  } catch (e) {
    console.error(e);
    throw e instanceof Error ? e : new Error("Unable to load campaigns.");
  }
}

export async function getPublishedCampaignBySlug(
  slug: string
): Promise<PublicCampaignView | null> {
  if (!hasSupabaseEnv()) {
    const d = getCampaignBySlug(slug);
    return d && d.status === "approved" ? fromDemo(d) : null;
  }

  try {
    const supabase = await createClient();
    const { data: r, error } = await supabase
      .from("campaigns")
      .select(
        `
      id, slug, title, short_description, story, category, goal, currency,
      country_code, location, beneficiary_name, status, identity_verified,
      created_at, end_date, organizer_id,
      campaign_media ( id, media_type, storage_path, sort_order ),
      campaign_payment_methods ( provider_name, payment_link, method, recipient_display_name, qr_code_path, instructions )
    `
      )
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      console.error("getPublishedCampaignBySlug", error.message);
      throw new Error("Unable to load campaign from the database.");
    }
    if (!r) {
      return null;
    }
    const row = r as { id: string; status: import("@/types/database").DbCampaignStatus } & Record<string, unknown>;
    if (!isPublicCampaign(row.status)) {
      return null;
    }

    const totals = await fetchTotals([row.id]);
    return mapCampaign(row as CampaignRow, totals.get(row.id));
  } catch (e) {
    console.error(e);
    throw e instanceof Error ? e : new Error("Unable to load campaign.");
  }
}

async function fetchTotals(campaignIds: string[]) {
  const map = new Map<string, { verified_amount: number; verified_count: number }>();
  if (campaignIds.length === 0) return map;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaign_fundraising_totals")
    .select("campaign_id, verified_amount, verified_count")
    .in("campaign_id", campaignIds);
  if (error) {
    console.error("campaign_fundraising_totals", error.message);
    throw new Error("Unable to load verified fundraising totals.");
  }
  for (const row of (data ?? []) as Array<{
    campaign_id: string;
    verified_amount: number | null;
    verified_count: number | null;
  }>) {
    map.set(row.campaign_id, {
      verified_amount: Number(row.verified_amount ?? 0),
      verified_count: Number(row.verified_count ?? 0),
    });
  }
  return map;
}

function mapCampaign(
  r: CampaignRow,
  totals?: { verified_amount: number; verified_count: number }
): PublicCampaignView {
  const mediaRows = (r.campaign_media ?? [])
    .slice()
    .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
  const media = mediaRows.map(
    (m: { id: string; media_type: "image" | "video"; storage_path: string }) => ({
      id: m.id,
      type: m.media_type,
      url: publicMediaUrl(m.storage_path),
    })
  );
  const pay = Array.isArray(r.campaign_payment_methods)
    ? r.campaign_payment_methods[0]
    : r.campaign_payment_methods;

  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    shortDescription: r.short_description,
    story: r.story,
    category: r.category,
    goal: Number(r.goal),
    raised: totals?.verified_amount ?? 0,
    currency: r.currency as CurrencyCode,
    countryCode: r.country_code ?? "",
    location: r.location ?? "",
    beneficiaryName: r.beneficiary_name ?? "",
    organizerName: "",
    status: r.status,
    verified: Boolean(r.identity_verified),
    createdAt: r.created_at,
    endDate: r.end_date ?? undefined,
    imageUrl: media[0]?.url ?? "/next.svg",
    media,
    payment: pay
      ? {
          providerName: pay.provider_name,
          paymentLink: pay.payment_link ?? undefined,
          method: pay.method,
          recipientDisplayName: pay.recipient_display_name,
          qrCodeUrl: pay.qr_code_path ? publicMediaUrl(pay.qr_code_path) : undefined,
          instructions: pay.instructions ?? undefined,
        }
      : undefined,
    verifiedDonationCount: totals?.verified_count ?? 0,
  };
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "campaign"
  );
}
