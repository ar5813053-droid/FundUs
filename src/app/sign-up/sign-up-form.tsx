"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";
import { signUp } from "@/app/actions/auth";

export function SignUpForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!country) {
      setError("Country is required.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.set("country", country);
    setLoading(true);
    const result = await signUp(fd);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.push("/verify-email");
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error && (
        <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      <Input label="Full name" name="name" required placeholder="Your name" autoComplete="name" />
      <Input
        label="Email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        autoComplete="email"
      />
      <CountrySelect value={country} onChange={setCountry} required />
      <Input label="State / Province / Region" name="region" autoComplete="address-level1" />
      <Input label="City" name="city" autoComplete="address-level2" />
      <Input
        label="Password"
        name="password"
        type="password"
        required
        placeholder="At least 8 characters"
        autoComplete="new-password"
        minLength={8}
      />
      <p className="text-xs text-muted-foreground">
        Check your email to verify your account. Street address can be added later in settings and is
        never shown on public campaign pages.
      </p>
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}
