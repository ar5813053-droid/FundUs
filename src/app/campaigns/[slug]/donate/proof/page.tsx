import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedCampaignBySlug } from "@/lib/data/campaigns";
import { ProofForm } from "./proof-form";
import type { Campaign } from "@/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ amount?: string }> };

export const metadata: Metadata = { title: "Submit payment proof" };
export const dynamic = "force-dynamic";

export default async function ProofPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { amount } = await searchParams;
  const data = await getPublishedCampaignBySlug(slug);
  if (!data) notFound();
  const n = amount ? Number(amount) : undefined;

  const campaign: Campaign = {
    id: data.id,
    slug: data.slug,
    title: data.title,
    shortDescription: data.shortDescription,
    story: data.story,
    category: data.category as Campaign["category"],
    goal: data.goal,
    raised: data.raised,
    currency: data.currency,
    countryCode: data.countryCode,
    media: data.media,
    imageUrl: data.imageUrl,
    beneficiaryName: data.beneficiaryName,
    organizerName: data.organizerName,
    location: data.location,
    status: "approved",
    verified: data.verified,
    createdAt: data.createdAt,
    payment: data.payment,
    verifiedDonationCount: data.verifiedDonationCount,
  };

  return <ProofForm campaign={campaign} defaultAmount={n && n > 0 ? n : undefined} />;
}
