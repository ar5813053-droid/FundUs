"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);

    try {
      const form = e.currentTarget;
      const password = String(new FormData(form).get("password") ?? "");
      const confirm = String(new FormData(form).get("confirm") ?? "");

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setError("Passwords do not match.");
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError(
          "Your reset session is missing or has expired. Request a new password-reset email and open the link again."
        );
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        console.error("updateUser password failed", updateError.message);
        setError(
          updateError.message?.toLowerCase().includes("session")
            ? "Your reset session has expired. Please request a new password-reset link."
            : "Could not update password. Please try again or request a new reset link."
        );
        return;
      }

      setOk(true);
      // Give the user a moment to read success, then go to sign-in
      window.setTimeout(() => {
        router.push("/sign-in");
        router.refresh();
      }, 1500);
    } catch (err) {
      console.error("update password unexpected", err);
      setError("Something went wrong while updating your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Open this page from your password-reset email so your recovery session is active."
    >
      {ok ? (
        <div className="space-y-3 text-center">
          <p className="rounded-lg bg-success-light px-3 py-2 text-sm text-success" role="status">
            Password updated successfully. Redirecting you to sign in…
          </p>
          <Link href="/sign-in" className="text-sm font-medium text-primary hover:underline">
            Sign in now
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {error && (
            <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
              {error}
            </p>
          )}
          <Input
            label="New password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            disabled={loading}
          />
          <Input
            label="Confirm password"
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            disabled={loading}
          />
          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            {loading ? "Updating password…" : "Update password"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            If this fails, use{" "}
            <Link href="/forgot-password" className="font-medium text-primary hover:underline">
              Forgot password
            </Link>{" "}
            to request a fresh link.
          </p>
        </form>
      )}
    </AuthShell>
  );
}
