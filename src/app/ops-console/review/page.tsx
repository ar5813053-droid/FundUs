import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { ReviewQueue } from "./review-queue";

export const metadata: Metadata = { title: "Campaign review" };

export default function OpsReviewPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Campaign review queue</h1>
        <div className="mt-8">
          <ReviewQueue campaigns={[]} />
        </div>
      </Container>
    </Section>
  );
}
