import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

export const metadata: Metadata = { title: "Verify email" };

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Check your email" subtitle="We sent a verification link to your email address.">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
          <Mail className="h-7 w-7" />
        </div>
        <p className="text-sm text-muted-foreground">
          Open the link in that email to verify your account, then sign in. If you do not see the email, check your spam folder.
        </p>
        <Link href="/account" className="mt-6 w-full">
          <Button className="w-full">Continue to account</Button>
        </Link>
      </div>
    </AuthShell>
  );
}
