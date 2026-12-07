"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";

export function SignUpForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nextErrors: Record<string, string> = {};
    if (!fd.get("name")) nextErrors.name = "Name is required";
    if (!fd.get("email")) nextErrors.email = "Email is required";
    if (!country) nextErrors.country = "Country is required";
    if (!fd.get("password") || String(fd.get("password")).length < 8) {
      nextErrors.password = "Password must be at least 8 characters";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/verify-email");
    }, 600);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Input label="Full name" name="name" required placeholder="Your name" autoComplete="name" error={errors.name} />
      <Input
        label="Email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email}
      />
      <CountrySelect value={country} onChange={setCountry} required error={errors.country} />
      <Input label="State / Province / Region" name="region" placeholder="Optional at sign-up" autoComplete="address-level1" />
      <Input label="City" name="city" placeholder="Optional at sign-up" autoComplete="address-level2" />
      <Input
        label="Password"
        name="password"
        type="password"
        required
        placeholder="At least 8 characters"
        autoComplete="new-password"
        minLength={8}
        error={errors.password}
      />
      <p className="text-xs text-muted-foreground">
        Street address can be completed later in account settings. Private addresses are never shown on
        public campaign pages.
      </p>
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}
