import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Security settings" };

export default function SecurityPage() {
  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Security</h1>
        <p className="mt-1 text-sm text-muted-foreground">Password change is simulated only.</p>
        <form className="mt-8 space-y-4">
          <Input label="Current password" type="password" name="current" />
          <Input label="New password" type="password" name="new" />
          <Button type="button">Update password</Button>
        </form>
      </Container>
    </Section>
  );
}
