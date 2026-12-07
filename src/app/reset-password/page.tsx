import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Choose a new password" subtitle="Demo form — no password is stored.">
      <form className="space-y-4">
        <Input label="New password" name="password" type="password" required minLength={8} />
        <Input label="Confirm password" name="confirm" type="password" required minLength={8} />
        <Button type="button" className="w-full">
          Update password
        </Button>
      </form>
    </AuthShell>
  );
}
