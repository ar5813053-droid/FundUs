import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Shield, BadgeCheck, Ban, Megaphone } from "lucide-react";

export const metadata: Metadata = { title: "Trust & Safety" };

export default function TrustSafetyPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Trust & Safety</h1>
        <p className="mt-3 text-muted-foreground">
          How we protect donors and fundraisers on FundUs.
        </p>
        <div className="mt-10 space-y-8">
          {[
            {
              icon: BadgeCheck,
              t: "Manual campaign approval",
              d: "Campaigns are not public until an admin reviews the submission and identity details.",
            },
            {
              icon: Shield,
              t: "Verification badges",
              d: "When verification is complete, campaigns can show a verified indicator. Demo data may show sample badges.",
            },
            {
              icon: Ban,
              t: "Currency-aware campaigns",
              d: "Each campaign uses its own currency. Raised totals are never mixed across currencies without conversion infrastructure.",
            },
            {
              icon: Megaphone,
              t: "Responsible advertising",
              d: "If ads are introduced, they will never interrupt donation flows or appear adjacent to donate actions.",
            },
          ].map((item) => (
            <div key={item.t} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">{item.t}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{item.d}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted-foreground">
          Report suspicious campaigns via the report control on campaign pages or contact us.
        </p>
      </Container>
    </Section>
  );
}
