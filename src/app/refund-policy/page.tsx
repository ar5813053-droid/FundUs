import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Refund policy" };

export default function RefundPolicyPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Refund policy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          Donations on FundUs are completed through the payment method or link provided by each campaign
          organizer. Refunds, if any, are governed by that organizer and by the external payment provider
          used for the transfer.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          FundUs does not collect donation funds into a platform wallet and cannot issue refunds for
          payments made directly to organizers. If you believe a campaign is misleading, contact us at{" "}
          <a href="mailto:fundus@outlook.in" className="text-primary hover:underline">
            fundus@outlook.in
          </a>
          .
        </p>
      </Container>
    </Section>
  );
}
