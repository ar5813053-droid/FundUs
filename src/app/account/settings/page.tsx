"use client";

import { useState } from "react";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";
import { updateProfile } from "@/app/actions/auth";

export default function SettingsPage() {
  const [country, setCountry] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    if (country) fd.set("country", country);
    const r = await updateProfile(fd);
    setLoading(false);
    if (r.error) setError(r.error);
    else setMsg("Profile updated.");
  }

  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Account settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Residential address is private and not shown on campaigns.
        </p>
        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          {error && <p className="text-sm text-error">{error}</p>}
          {msg && <p className="text-sm text-success">{msg}</p>}
          <Input label="Full name" name="name" required />
          <CountrySelect value={country} onChange={setCountry} required />
          <Input label="State / Province / Region" name="region" />
          <Input label="City" name="city" />
          <Input label="Street address" name="street" autoComplete="street-address" />
          <Input label="Postal / ZIP code" name="postal" autoComplete="postal-code" />
          <Button type="submit" loading={loading}>
            Save changes
          </Button>
        </form>
      </Container>
    </Section>
  );
}
