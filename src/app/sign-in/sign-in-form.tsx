"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SignInForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/account");
    }, 600);
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Input label="Email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
      <Input label="Password" name="password" type="password" required placeholder="••••••••" autoComplete="current-password" />
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" className="w-full" loading={loading}>
        Sign in
      </Button>
    </form>
  );
}
