import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { GlobalDonationReview } from "./global-review";
import type { DonationSubmission, CurrencyCode } from "@/types";

export const metadata: Metadata = { title: "Donation verification" };
export const dynamic = "force-dynamic";

export default async function OpsDonationsPage() {
  let initial: DonationSubmission[] = [];
  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("donations")
        .select("*, campaigns(title, slug)")
        .order("created_at", { ascending: false })
        .limit(100);
      initial = (data ?? []).map((d) => {
        const camp = d.campaigns as unknown as { title: string; slug: string } | null;
        return {
          id: d.id,
          campaignId: d.campaign_id,
          campaignSlug: camp?.slug ?? "",
          campaignTitle: camp?.title ?? "",
          donorName: d.donor_name,
          donorEmail: d.donor_email,
          amount: Number(d.amount),
          currency: d.currency as CurrencyCode,
          transactionId: d.transaction_reference,
          paymentDate: d.payment_date,
          status: d.status,
          submittedAt: d.created_at,
          receiptFileName: d.receipt_path ?? undefined,
          reviewNote: d.review_note ?? undefined,
        };
      });
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Global donation review</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Admin-only (middleware + RLS). Human verification required — no auto-approval from receipts.
        </p>
        <div className="mt-8">
          <GlobalDonationReview initial={initial} />
        </div>
      </Container>
    </Section>
  );
}
