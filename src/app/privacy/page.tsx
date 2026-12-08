import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Section>
      <Container className="max-w-3xl prose-fundus">
        <h1 className="font-display text-3xl font-bold">Privacy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          FundUs collects account information you provide (such as name, email, and location fields) to
          operate crowdfunding features, communicate with you, and keep the platform secure. Campaign
          content you publish may be visible to the public when a campaign is approved.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          Payment details for donations are handled between donors and campaign organizers through
          external instructions or links. FundUs does not process card payments on your behalf in the
          current product. We do not sell personal information.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          For privacy questions, contact{" "}
          <a href="mailto:fundus@outlook.in" className="text-primary hover:underline">
            fundus@outlook.in
          </a>
          .
        </p>
      </Container>
    </Section>
  );
}
