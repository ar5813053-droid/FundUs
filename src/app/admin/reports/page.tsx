import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Reported campaigns" };

export default function AdminReportsPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Reported campaigns</h1>
        <EmptyState title="No open reports" description="There are no open reports right now." />
      </Container>
    </Section>
  );
}
