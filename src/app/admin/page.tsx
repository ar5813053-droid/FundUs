import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getApprovedCampaigns, PENDING_DEMO_CAMPAIGNS } from "@/data/campaigns";

export const metadata: Metadata = { title: "Admin overview" };

export default function AdminOverviewPage() {
  const approved = getApprovedCampaigns().length;
  const pending = PENDING_DEMO_CAMPAIGNS.length;

  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Admin overview</h1>
        <p className="mt-1 text-muted-foreground">
          Prototype metrics from demo data only — not live platform statistics.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Approved (demo)", value: approved },
            { label: "Pending review", value: pending },
            { label: "Open reports", value: 0 },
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
        <div className="mt-8">
          <Link href="/admin/review" className="text-sm font-medium text-primary hover:underline">
            Open review queue →
          </Link>
        </div>
        <Badge variant="warning" className="mt-6">
          Demo mode
        </Badge>
      </Container>
    </Section>
  );
}
