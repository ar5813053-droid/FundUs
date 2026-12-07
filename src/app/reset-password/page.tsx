"use client";

import { useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updatePassword } from "@/app/actions/auth";

export default function ResetPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const r = await updatePassword(new FormData(e.currentTarget));
    setLoading(false);
    if (r.error) setError(r.error);
    else setOk(true);
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Requires an active recovery session from email.">
      {ok ? (
        <p className="text-sm text-success">Password updated. You can sign in with your new password.</p>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          {error && <p className="text-sm text-error">{error}</p>}
          <Input label="New password" name="password" type="password" required minLength={8} />
          <Input label="Confirm password" name="confirm" type="password" required minLength={8} />
          <Button type="submit" className="w-full" loading={loading}>
            Update password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
