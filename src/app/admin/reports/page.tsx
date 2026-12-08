import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          User-submitted campaign reports will appear here when report intake is connected.
        </p>
        <div className="mt-8">
          <EmptyState
            title="No open reports"
            description="There are no report records to display."
          />
        </div>
      </Container>
    </Section>
  );
}
