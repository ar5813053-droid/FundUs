import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "About FundUs" };

export default function AboutPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">About FundUs</h1>
        <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed">
          <p>
            FundUs is an India-focused crowdfunding platform built around transparency and trust.
            We charge <strong className="text-foreground">0% platform commission</strong> on donations.
          </p>
          <p>
            Anyone may submit a campaign. Before a campaign becomes public, it goes through manual
            admin approval and identity verification. This reduces misuse and sets clear expectations
            for donors and fundraisers.
          </p>
          <p>
            The initial MVP uses external donation payment links. Foreign donations are disabled.
            Optional advertising may fund the platform later — ads will never interrupt donation flows
            or sit next to donate buttons.
          </p>
          <p className="text-sm">
            This website currently shows demo content for product development. It is not processing
            live donations.
          </p>
        </div>
      </Container>
    </Section>
  );
}
