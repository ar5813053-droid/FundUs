import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Account settings" };

export default function SettingsPage() {
  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Account settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Demo form — changes are not saved.</p>
        <form className="mt-8 space-y-4">
          <Input label="Display name" name="name" defaultValue="Demo User" />
          <Input label="Email" name="email" type="email" defaultValue="demo@fundus.in" />
          <Input label="Phone" name="phone" placeholder="+91" />
          <Button type="button">Save changes</Button>
        </form>
      </Container>
    </Section>
  );
}
