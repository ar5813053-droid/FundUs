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

export type ListCampaignsResult =
  | { ok: true; campaigns: PublicCampaignView[] }
  | { ok: false; error: string };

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

/** Production campaigns row (+ nested relations) */
export type CampaignRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  goal_amount: number | string;
  currency: string;
  country_code?: string | null;
  location?: string | null;
  beneficiary_name?: string | null;
  status: string;
  created_at: string;
  end_at?: string | null;
  campaign_media?: Array<{
    id: string;
    media_type: "image" | "video";
    storage_path: string;
    sort_order: number;
  }>;
  campaign_payment_methods?:
    | PaymentMethodRow
    | PaymentMethodRow[]
    | null;
};

type PaymentMethodRow = {
  provider: string;
  method_label: string;
  recipient_name: string;
  payment_link?: string | null;
  payment_instructions?: string | null;
  qr_storage_path?: string | null;
  is_active?: boolean;
};

const CAMPAIGN_SELECT = `
  id, slug, title, summary, description, category, goal_amount, currency,
  country_code, location, beneficiary_name, status,
  created_at, end_at, creator_id,
  campaign_media ( id, media_type, storage_path, sort_order ),
  campaign_payment_methods ( provider, method_label, recipient_name, payment_link, payment_instructions, qr_storage_path, is_active )
`;


/** Only active payment methods; never fall back to inactive rows. */
export function selectActivePaymentMethod(
  methods: CampaignRow["campaign_payment_methods"]
): PaymentMethodRow | null {
  if (methods == null) return null;
  if (Array.isArray(methods)) {
    if (methods.length === 0) return null;
    return methods.find((p) => p.is_active !== false) ?? null;
  }
  return methods.is_active !== false ? methods : null;
}

/** Map DB row → UI view (frontend field names unchanged). */
export function mapCampaignRow(
  r: CampaignRow,
  totals?: { verified_amount: number; verified_count: number }
): PublicCampaignView {
  const mediaRows = (r.campaign_media ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);
  const media = mediaRows.map((m) => ({
    id: m.id,
    type: m.media_type,
    url: publicMediaUrl(m.storage_path),
  }));

  const pay = selectActivePaymentMethod(r.campaign_payment_methods);

  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    shortDescription: r.summary ?? "",
    story: r.description ?? "",
    category: r.category,
    goal: Number(r.goal_amount),
    raised: totals?.verified_amount ?? 0,
    currency: r.currency as CurrencyCode,
    countryCode: r.country_code ?? "",
    location: r.location ?? "",
    beneficiaryName: r.beneficiary_name ?? "",
    organizerName: "",
    status: r.status,
    // identity_verified is not a campaigns column in production
    verified: false,
    createdAt: r.created_at,
    endDate: r.end_at ?? undefined,
    imageUrl: media[0]?.url ?? "/next.svg",
    media,
    payment: pay
      ? {
          providerName: pay.provider,
          paymentLink: pay.payment_link ?? undefined,
          method: pay.method_label,
          recipientDisplayName: pay.recipient_name,
          qrCodeUrl: pay.qr_storage_path
            ? publicMediaUrl(pay.qr_storage_path)
            : undefined,
          instructions: pay.payment_instructions ?? undefined,
        }
      : undefined,
    verifiedDonationCount: totals?.verified_count ?? 0,
  };
}

export async function listPublishedCampaigns(): Promise<PublicCampaignView[]> {
  const result = await listPublishedCampaignsResult();
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result.campaigns;
}

/** Prefer this when callers must distinguish empty success vs failure. */
export async function listPublishedCampaignsResult(): Promise<ListCampaignsResult> {
  if (!hasSupabaseEnv()) {
    // Local/demo only — not shown as production data on Vercel when env is set
    return { ok: true, campaigns: getApprovedCampaigns().map(fromDemo) };
  }

  try {
    const supabase = await createClient();
    const { data: rows, error } = await supabase
      .from("campaigns")
      .select(CAMPAIGN_SELECT)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("listPublishedCampaigns", error.message, error.code, error.details);
      return { ok: false, error: "Unable to load campaigns from the database." };
    }

    const rowList = (rows ?? []) as unknown as CampaignRow[];
    const ids = rowList.map((r) => r.id);
    const totals = await fetchTotals(ids);
    return {
      ok: true,
      campaigns: rowList.map((r) => mapCampaignRow(r, totals.get(r.id))),
    };
  } catch (e) {
    console.error(e);
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Unable to load campaigns.",
    };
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
      .select(CAMPAIGN_SELECT)
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      console.error("getPublishedCampaignBySlug", error.message, error.code);
      throw new Error("Unable to load campaign from the database.");
    }
    if (!r) return null;

    const row = r as unknown as CampaignRow;
    if (!isPublicCampaign(row.status as import("@/types/database").DbCampaignStatus)) {
      return null;
    }

    const totals = await fetchTotals([row.id]);
    return mapCampaignRow(row, totals.get(row.id));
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

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "campaign"
  );
}
