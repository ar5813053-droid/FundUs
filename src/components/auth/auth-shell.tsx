import Link from "next/link";
import { Heart } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 font-display text-xl font-bold text-primary">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <Heart className="h-4 w-4 fill-current" />
            </span>
            FundUs
          </Link>
          <h1 className="mt-6 font-display text-2xl font-bold text-foreground">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          {children}
        </div>
        {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Authentication is simulated in this phase — no accounts are created on a server.
        </p>
      </div>
    </div>
  );
}
