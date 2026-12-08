import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin settings" };

export default function AdminSettingsPage() {
  return (
    <Section>
      <Container className="max-w-xl">
        <h1 className="font-display text-3xl font-bold">Admin settings</h1>
        <Card className="mt-8">
          <CardContent className="space-y-3 p-6 text-sm">
            <p>
              <strong>Platform commission:</strong> 0%
            </p>
            <p>
              <strong>Payments:</strong> External links and organizer instructions only
            </p>
            <p>
              <strong>Campaign visibility:</strong> Requires review before publication
            </p>
            <p className="text-muted-foreground">
              This page summarizes policy. It does not change live configuration.
            </p>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
