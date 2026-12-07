import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { DEMO_DONATION_SUBMISSIONS } from "@/data/campaigns";
import { GlobalDonationReview } from "./global-review";

export const metadata: Metadata = { title: "Donation verification" };

export default function OpsDonationsPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Global donation review</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Search and filter are UI-only. Backend authorization and persistence required for production.
          Future AI recommendations must not auto-approve.
        </p>
        <div className="mt-8">
          <GlobalDonationReview initial={DEMO_DONATION_SUBMISSIONS} />
        </div>
      </Container>
    </Section>
  );
}
