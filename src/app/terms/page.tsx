import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Terms of use</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          By using FundUs you agree to use the platform lawfully and honestly. Campaign organizers are
          responsible for the accuracy of their campaigns and for the payment instructions they provide.
          Donors are responsible for confirming payment details before sending funds.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          FundUs may review, pause, or remove campaigns that violate our policies or applicable law.
          FundUs does not guarantee fundraising outcomes and does not hold donation funds for organizers.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          Questions:{" "}
          <a href="mailto:fundus@outlook.in" className="text-primary hover:underline">
            fundus@outlook.in
          </a>
          .
        </p>
      </Container>
    </Section>
  );
}
