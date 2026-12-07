import Link from "next/link";
import { LayoutDashboard, ClipboardList, Banknote, Settings } from "lucide-react";

const links = [
  { href: "/ops-console", label: "Overview", icon: LayoutDashboard },
  { href: "/ops-console/review", label: "Campaign review", icon: ClipboardList },
  { href: "/ops-console/donations", label: "Donations", icon: Banknote },
  { href: "/ops-console/settings", label: "Settings", icon: Settings },
];

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-b border-border bg-background">
      <div className="container-page py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Operations</p>
            <p className="text-xs text-muted-foreground">
              Restricted UI scaffold — URL secrecy is not authentication. Server-side admin roles required
              before production.
            </p>
          </div>
          <nav className="flex flex-wrap gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface hover:text-foreground"
              >
                <l.icon className="h-3.5 w-3.5" />
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
