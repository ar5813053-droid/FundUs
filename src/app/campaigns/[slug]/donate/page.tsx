import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedCampaignBySlug } from "@/lib/data/campaigns";
import { DonateAmountForm } from "./donate-amount-form";
import type { Campaign } from "@/types";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getPublishedCampaignBySlug(slug);
  return { title: c ? `Donate — ${c.title}` : "Donate" };
}

export default async function DonateAmountPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedCampaignBySlug(slug);
  if (!data) notFound();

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

  return <DonateAmountForm campaign={campaign} />;
}
