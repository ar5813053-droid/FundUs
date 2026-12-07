import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Donation history" };

export default function DonationsPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-2xl font-bold">Donation history</h1>
        <EmptyState
          title="No donations yet"
          description="When you support campaigns via external links, history can appear here in a future phase."
          action={
            <Link href="/explore">
              <Button>Explore campaigns</Button>
            </Link>
          }
        />
      </Container>
    </Section>
  );
}
