import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { CreatorDonationReview } from "./creator-review";
import type { DonationSubmission } from "@/types";
import type { CurrencyCode } from "@/types";

export const metadata: Metadata = { title: "Review donations" };
export const dynamic = "force-dynamic";

export default async function CreatorDonationsPage() {
  let items: DonationSubmission[] = [];

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: myCampaigns } = await supabase
          .from("campaigns")
          .select("id, slug, title")
          .eq("creator_id", user.id);
        const ids = (myCampaigns ?? []).map((c) => c.id);
        if (ids.length) {
          const { data: donations } = await supabase
            .from("donations")
            .select("*")
            .in("campaign_id", ids)
            .eq("status", "pending")
            .order("created_at", { ascending: false });
          const titleById = new Map((myCampaigns ?? []).map((c) => [c.id, c]));
          items = ((donations ?? []) as Array<Record<string, unknown>>).map((d) => ({
            id: String(d.id),
            campaignId: String(d.campaign_id),
            campaignSlug: titleById.get(String(d.campaign_id))?.slug ?? "",
            campaignTitle: titleById.get(String(d.campaign_id))?.title ?? "",
            donorName: String(d.donor_name),
            donorEmail: String(d.donor_email),
            amount: Number(d.amount),
            currency: d.currency as CurrencyCode,
            transactionId: String(d.transaction_reference),
            paymentDate: String(d.payment_date),
            message: (d.message as string | null) ?? undefined,
            receiptFileName: (d.receipt_storage_path as string | null) ?? undefined,
            status: d.status as DonationSubmission["status"],
            submittedAt: String(d.created_at),
            reviewNote: (d.review_note as string | null) ?? undefined,
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <Section>
      <Container>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold">Donation submissions</h1>
          <Badge variant="info">Your campaigns</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Verify only after checking the external payment. RLS restricts you to campaigns you own.
        </p>
        <div className="mt-8">
          <CreatorDonationReview initial={items} />
        </div>
      </Container>
    </Section>
  );
}
