import Link from "next/link";
import { Heart } from "lucide-react";

const columns = [
  {
    title: "Discover",
    links: [
      { href: "/explore", label: "Explore campaigns" },
      { href: "/how-it-works", label: "How FundUs works" },
      { href: "/categories/medical", label: "Medical" },
      { href: "/categories/education", label: "Education" },
    ],
  },
  {
    title: "Fundraise",
    links: [
      { href: "/start-campaign", label: "Start a campaign" },
      { href: "/trust-safety", label: "Trust & Safety" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/refund-policy", label: "Refund & Donation Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <Heart className="h-4 w-4 fill-current" />
              </span>
              FundUs
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Global crowdfunding with <strong className="text-foreground">0% platform commission</strong>.
              Campaigns are reviewed before going public.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Organizers supply payment instructions. Only verified donations count toward raised totals.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FundUs. Global crowdfunding.</p>
          <p>FundUs does not process or hold donation payments. Organizers receive support through their own payment instructions.</p>
        </div>
      </div>
    </footer>
  );
}
