"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function PasswordChangeForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setSuccess(null);
    setLoading(true);

    const form = e.currentTarget;
    const fd = new FormData(form);
    const currentPassword = String(fd.get("current") ?? "");
    const newPassword = String(fd.get("new") ?? "");
    const confirmPassword = String(fd.get("confirm") ?? "");

    try {
      if (!currentPassword) {
        setError("Enter your current password.");
        return;
      }
      if (newPassword.length < 8) {
        setError("New password must be at least 8 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New password and confirmation do not match.");
        return;
      }
      if (newPassword === currentPassword) {
        setError("New password must be different from your current password.");
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.email) {
        setError("Your session has expired. Please sign in again and retry.");
        return;
      }

      // Verify current password without relying on a separate server secret
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (verifyError) {
        setError("Current password is incorrect.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        console.error("account security updateUser failed", updateError.message);
        setError(
          updateError.message?.toLowerCase().includes("session")
            ? "Your session has expired. Please sign in again and retry."
            : "Could not update password. Please try again."
        );
        return;
      }

      form.reset();
      setSuccess("Password updated successfully. Use your new password the next time you sign in.");
    } catch (err) {
      console.error("account security password change unexpected", err);
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit} noValidate>
      {error && (
        <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg bg-success-light px-3 py-2 text-sm text-success" role="status">
          {success}
        </p>
      )}
      <Input
        label="Current password"
        type="password"
        name="current"
        required
        autoComplete="current-password"
        disabled={loading}
      />
      <Input
        label="New password"
        type="password"
        name="new"
        required
        minLength={8}
        autoComplete="new-password"
        disabled={loading}
      />
      <Input
        label="Confirm new password"
        type="password"
        name="confirm"
        required
        minLength={8}
        autoComplete="new-password"
        disabled={loading}
      />
      <Button type="submit" loading={loading} disabled={loading}>
        {loading ? "Updating password…" : "Update password"}
      </Button>
    </form>
  );
}
