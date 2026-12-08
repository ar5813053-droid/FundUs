import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Ops settings" };

export default function OpsSettingsPage() {
  return (
    <Section>
      <Container className="max-w-xl">
        <h1 className="font-display text-3xl font-bold">Settings</h1>
        <Card className="mt-8">
          <CardContent className="space-y-2 p-6 text-sm">
            <p>
              <strong>Platform commission:</strong> 0%
            </p>
            <p>
              <strong>Payments:</strong> Organizer-supplied links and instructions
            </p>
            <p>
              <strong>Verification:</strong> Manual review
            </p>
            <p className="text-muted-foreground">
              These values describe current platform policy. They are not editable on this screen.
            </p>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
