import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Page() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Terms and Conditions</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">These terms are a placeholder for the FundUs product. They will be finalized with legal counsel before public launch. By using this demo site you acknowledge content is illustrative.</p>
      </Container>
    </Section>
  );
}
