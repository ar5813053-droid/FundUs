import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/container";

export default function ForbiddenPage() {
  return (
    <Section>
      <Container className="max-w-md text-center">
        <p className="text-sm font-semibold text-error">403</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Access denied</h1>
        <p className="mt-2 text-muted-foreground">You do not have permission to view this page.</p>
        <Link href="/" className="mt-6 inline-block">
          <Button variant="outline">Go home</Button>
        </Link>
      </Container>
    </Section>
  );
}
