import { Container, Section } from "@/components/ui/container";

export default function MaintenancePage() {
  return (
    <Section>
      <Container className="max-w-md text-center">
        <h1 className="font-display text-3xl font-bold">Scheduled maintenance</h1>
        <p className="mt-3 text-muted-foreground">
          FundUs is temporarily unavailable. Please check back shortly.
        </p>
      </Container>
    </Section>
  );
}
