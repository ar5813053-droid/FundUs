import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">This privacy notice is a placeholder. FundUs will publish a full policy before collecting personal data in production. Do not submit sensitive identity documents through this demo.</p>
      </Container>
    </Section>
  );
}
