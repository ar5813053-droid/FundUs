import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Refund and Donation Policy" };

export default function Page() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Refund and Donation Policy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">Donations in the live product will be governed by the external payment provider and campaign organizer policies. FundUs does not process payments in the MVP. This page is a placeholder for the published policy.</p>
      </Container>
    </Section>
  );
}
