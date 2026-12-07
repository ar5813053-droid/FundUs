import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Saved campaigns" };

export default function SavedPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-2xl font-bold">Saved campaigns</h1>
        <EmptyState
          title="Nothing saved"
          description="Bookmark campaigns you care about. Persistence requires the future backend."
          action={
            <Link href="/explore">
              <Button variant="outline">Browse campaigns</Button>
            </Link>
          }
        />
      </Container>
    </Section>
  );
}
