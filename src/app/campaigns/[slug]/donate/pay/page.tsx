import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCampaignBySlug } from "@/data/campaigns";
import { PaymentInstructions } from "./payment-instructions";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ amount?: string }> };

export const metadata: Metadata = { title: "Payment instructions" };

export default async function PaymentInstructionsPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { amount } = await searchParams;
  const campaign = getCampaignBySlug(slug);
  if (!campaign || campaign.status !== "approved") notFound();
  const n = Number(amount);
  if (!amount || Number.isNaN(n) || n <= 0) notFound();

  return <PaymentInstructions campaign={campaign} amount={n} />;
}
