import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCampaignBySlug } from "@/data/campaigns";
import { DonateAmountForm } from "./donate-amount-form";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCampaignBySlug(slug);
  return { title: c ? `Donate — ${c.title}` : "Donate" };
}

export default async function DonateAmountPage({ params }: Props) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign || campaign.status !== "approved") notFound();

  return <DonateAmountForm campaign={campaign} />;
}
