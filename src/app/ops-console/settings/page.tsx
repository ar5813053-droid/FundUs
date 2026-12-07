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
              <strong>Payments:</strong> Organizer-supplied links / instructions
            </p>
            <p>
              <strong>Verification:</strong> Manual (AI assist planned — not automatic)
            </p>
            <p className="text-muted-foreground">
              This route is not linked from public navigation. It is not a security boundary by itself.
            </p>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
