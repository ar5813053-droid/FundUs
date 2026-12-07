import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "About FundUs" };

export default function AboutPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">About FundUs</h1>
        <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
          <p>
            FundUs is a <strong className="text-foreground">global crowdfunding platform</strong>{" "}
            with <strong className="text-foreground">0% platform commission</strong> on donations.
          </p>
          <p>
            Anyone may submit a campaign. Before a campaign becomes public, it goes through manual
            admin approval. Campaign organizers provide their own payment links or instructions.
            Donors pay externally, then submit proof. Only verified donations increase the public
            raised amount.
          </p>
          <p>
            FundUs does not process or hold donation funds. Optional advertising may fund the
            platform later — ads will never interrupt donation flows or sit next to donate buttons.
          </p>
          <p className="text-sm">
            Contact:{" "}
            <a href="mailto:fundus@outlook.in" className="text-primary hover:underline">
              fundus@outlook.in
            </a>
          </p>
        </div>
      </Container>
    </Section>
  );
}
