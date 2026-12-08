import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Operations" };

export default function OpsConsolePage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Operations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review campaigns and donation verifications for FundUs.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/ops-console/review", label: "Campaign review", desc: "Approve or reject submissions" },
            { href: "/ops-console/donations", label: "Donation verification", desc: "Verify payment proofs" },
            { href: "/ops-console/settings", label: "Settings", desc: "Platform configuration notes" },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <Card hover className="h-full p-5">
                <CardContent className="p-0">
                  <p className="font-semibold">{item.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
