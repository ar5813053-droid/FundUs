"use client";

import { useState } from "react";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";

export default function SettingsPage() {
  const [country, setCountry] = useState("IN");
  const [saved, setSaved] = useState(false);

  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Account settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Demo form — not persisted. Residential address is private and not shown on campaigns.
        </p>
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
          }}
        >
          <Input label="Full name" name="name" defaultValue="Demo User" required />
          <Input label="Email" name="email" type="email" defaultValue="demo@example.com" required />
          <CountrySelect value={country} onChange={setCountry} required />
          <Input label="State / Province / Region" name="region" defaultValue="" />
          <Input label="City" name="city" />
          <Input label="Street address" name="street" autoComplete="street-address" />
          <Input label="Postal / ZIP code" name="postal" autoComplete="postal-code" />
          <Button type="submit">Save changes</Button>
          {saved && (
            <p className="text-sm text-success">Saved in this browser session only (demo).</p>
          )}
        </form>
      </Container>
    </Section>
  );
}
