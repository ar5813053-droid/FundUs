import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { ReviewQueue } from "./review-queue";

export const metadata: Metadata = { title: "Campaign review queue" };

export default function ReviewPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Review queue</h1>
        <p className="mt-1 text-muted-foreground">
          Approve or reject pending submissions. Actions here do not change real data.
        </p>
        <div className="mt-8">
          <ReviewQueue campaigns={[]} />
        </div>
      </Container>
    </Section>
  );
}
