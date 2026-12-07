import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCampaignBySlug } from "@/data/campaigns";
import { ProofForm } from "./proof-form";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ amount?: string }> };

export const metadata: Metadata = { title: "Submit payment proof" };

export default async function ProofPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { amount } = await searchParams;
  const campaign = getCampaignBySlug(slug);
  if (!campaign || campaign.status !== "approved") notFound();
  const n = amount ? Number(amount) : undefined;

  return <ProofForm campaign={campaign} defaultAmount={n && n > 0 ? n : undefined} />;
}
