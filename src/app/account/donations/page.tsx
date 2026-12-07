"use client";

import { useState } from "react";
import { Container, Section } from "@/components/ui/container";
import { DEMO_DONATION_SUBMISSIONS } from "@/data/campaigns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const variant = {
  pending: "warning" as const,
  verified: "success" as const,
  rejected: "error" as const,
};

export default function DonationsPage() {
  const [items] = useState(DEMO_DONATION_SUBMISSIONS);

  return (
    <Section>
      <Container className="max-w-2xl">
        <h1 className="font-display text-2xl font-bold">My donation submissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Status reflects verification of payment proof. Pending does not increase campaign raised totals.
        </p>
        <div className="mt-8 space-y-3">
          {items.map((d) => (
            <Card key={d.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{d.campaignTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatMoney(d.amount, d.currency)} · {d.transactionId}
                  </p>
                </div>
                <Badge variant={variant[d.status]}>{d.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/explore">
            <Button variant="outline">Explore campaigns</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}
