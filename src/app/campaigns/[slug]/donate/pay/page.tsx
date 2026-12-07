import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedCampaignBySlug } from "@/lib/data/campaigns";
import { PaymentInstructions } from "./payment-instructions";
import type { Campaign } from "@/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ amount?: string }> };

export const metadata: Metadata = { title: "Payment instructions" };
export const dynamic = "force-dynamic";

export default async function PaymentInstructionsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { amount } = await searchParams;
  const data = await getPublishedCampaignBySlug(slug);
  if (!data) notFound();
  const n = Number(amount);
  if (!amount || Number.isNaN(n) || n <= 0) notFound();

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

  return <PaymentInstructions campaign={campaign} amount={n} />;
}
