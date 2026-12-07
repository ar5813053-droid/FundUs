import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { getApprovedCampaigns, PENDING_DEMO_CAMPAIGNS, DEMO_DONATION_SUBMISSIONS } from "@/data/campaigns";

export const metadata: Metadata = { title: "Operations" };

export default function OpsOverviewPage() {
  const pendingDonations = DEMO_DONATION_SUBMISSIONS.filter((d) => d.status === "pending").length;
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Operations overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Demo metrics only.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Approved campaigns", value: getApprovedCampaigns().length },
            { label: "Pending campaigns", value: PENDING_DEMO_CAMPAIGNS.length },
            { label: "Pending donations", value: pendingDonations },
            { label: "Platform fee", value: "0%" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="mt-1 font-display text-2xl font-bold">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex gap-4 text-sm">
          <Link href="/ops-console/donations" className="font-medium text-primary hover:underline">
            Donation verification →
          </Link>
          <Link href="/ops-console/review" className="font-medium text-primary hover:underline">
            Campaign review →
          </Link>
        </div>
      </Container>
    </Section>
  );
}
