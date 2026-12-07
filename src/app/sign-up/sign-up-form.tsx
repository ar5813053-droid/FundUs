"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SignUpForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/verify-email");
    }, 600);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Input label="Full name" name="name" required placeholder="Your name" autoComplete="name" />
      <Input label="Email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
      <Input label="Password" name="password" type="password" required placeholder="At least 8 characters" autoComplete="new-password" minLength={8} />
      <Button type="submit" className="w-full" loading={loading}>
        Create account
      </Button>
    </form>
  );
}
