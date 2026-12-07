"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { requestPasswordReset } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const r = await requestPasswordReset(new FormData(e.currentTarget));
    setLoading(false);
    if (r.error) setError(r.error);
    else setMsg("If that email exists, a reset link has been sent.");
  }

  return (
    <AuthShell
      title="Reset password"
      subtitle="We will email a secure reset link when configured."
      footer={
        <Link href="/sign-in" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        {error && <p className="text-sm text-error">{error}</p>}
        {msg && <p className="text-sm text-success">{msg}</p>}
        <Input label="Email" name="email" type="email" required placeholder="you@example.com" />
        <Button type="submit" className="w-full" loading={loading}>
          Send reset link
        </Button>
      </form>
    </AuthShell>
  );
}
