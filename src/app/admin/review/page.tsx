import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { listPendingReviewCampaigns } from "@/app/actions/admin-campaigns";
import { ReviewQueue } from "./review-queue";

export const metadata: Metadata = { title: "Campaign review" };
export const dynamic = "force-dynamic";

export default async function AdminReviewPage() {
  const { campaigns, error } = await listPendingReviewCampaigns();
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Campaign review</h1>
        <div className="mt-8">
          <ReviewQueue campaigns={campaigns} loadError={error} />
        </div>
      </Container>
    </Section>
  );
}
