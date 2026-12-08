import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import type { CurrencyCode } from "@/types";

export const metadata: Metadata = { title: "Donation history" };
export const dynamic = "force-dynamic";

const variant = {
  pending: "warning" as const,
  verified: "success" as const,
  rejected: "error" as const,
};

export default async function DonationsPage() {
  const items: {
    id: string;
    title: string;
    amount: number;
    currency: CurrencyCode;
    tx: string;
    status: "pending" | "verified" | "rejected";
  }[] = [];
  let loadError: string | null = null;

  if (!hasSupabaseEnv()) {
    loadError = "Donation history is temporarily unavailable.";
  } else {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        loadError = "Sign in to view your donation submissions.";
      } else {
        const { data, error } = await supabase
          .from("donations")
          .select("id, amount, currency, transaction_reference, status, campaign_id, campaigns(title)")
          .eq("donor_id", user.id)
          .order("created_at", { ascending: false });
        if (error) {
          console.error("account donations", error.message);
          loadError = "Could not load donation history. Please try again later.";
        } else {
          for (const d of (data ?? []) as Array<Record<string, unknown>>) {
            const camp = d.campaigns as unknown as { title: string } | null;
            items.push({
              id: String(d.id),
              title: camp?.title ?? "Campaign",
              amount: Number(d.amount),
              currency: d.currency as CurrencyCode,
              tx: String(d.transaction_reference),
              status: d.status as "pending" | "verified" | "rejected",
            });
          }
        }
      }
    } catch (e) {
      console.error(e);
      loadError = "Could not load donation history. Please try again later.";
    }
  }

  return (
    <Section>
      <Container className="max-w-2xl">
        <h1 className="font-display text-2xl font-bold">My donation submissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pending proofs do not increase campaign raised totals until verified.
        </p>
        {loadError ? (
          <p className="mt-8 rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
            {loadError}
          </p>
        ) : (
          <div className="mt-8 space-y-3">
            {items.map((d) => (
              <Card key={d.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">{d.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatMoney(d.amount, d.currency)} · {d.tx}
                    </p>
                  </div>
                  <Badge variant={variant[d.status]}>{d.status}</Badge>
                </CardContent>
              </Card>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground">No submissions yet.</p>
            )}
          </div>
        )}
        <div className="mt-6">
          <Link href="/explore">
            <Button variant="outline">Explore campaigns</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}
