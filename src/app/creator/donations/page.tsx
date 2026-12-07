import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { CreatorDonationReview } from "./creator-review";
import { DEMO_DONATION_SUBMISSIONS } from "@/data/campaigns";

export const metadata: Metadata = { title: "Review donations" };

export default function CreatorDonationsPage() {
  return (
    <Section>
      <Container>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold">Donation submissions</h1>
          <Badge variant="info">Creator demo</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Review proofs for your campaigns. Approving is simulated in the browser. Production requires
          server-side authorization so creators only see their own campaigns and cannot self-approve
          as donors.
        </p>
        <div className="mt-8">
          <CreatorDonationReview initial={DEMO_DONATION_SUBMISSIONS.filter((d) => d.status === "pending")} />
        </div>
      </Container>
    </Section>
  );
}
