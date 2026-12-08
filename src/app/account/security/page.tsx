import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { PasswordChangeForm } from "./password-change-form";

export const metadata: Metadata = { title: "Security settings" };

export default function SecurityPage() {
  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Security</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Change your account password. You must enter your current password to continue.
        </p>
        <PasswordChangeForm />
      </Container>
    </Section>
  );
}
