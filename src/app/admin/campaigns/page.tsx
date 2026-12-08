import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import type { CurrencyCode } from "@/types";

export const metadata: Metadata = { title: "Admin campaigns" };
export const dynamic = "force-dynamic";

export default async function AdminCampaignsPage() {
  type Row = {
    id: string;
    title: string;
    slug: string;
    status: string;
    goal_amount: number;
    currency: string;
  };
  let rows: Row[] = [];
  let loadError: string | null = null;

  if (!hasSupabaseEnv()) {
    loadError = "Campaign list unavailable.";
  } else {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("campaigns")
        .select("id, title, slug, status, goal_amount, currency")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) {
        console.error(error.message);
        loadError = "Could not load campaigns.";
      } else {
        rows = ((data ?? []) as Row[]).map((r) => ({
          ...r,
          goal_amount: Number(r.goal_amount),
        }));
      }
    } catch (e) {
      console.error(e);
      loadError = "Could not load campaigns.";
    }
  }

  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Campaigns</h1>
        {loadError ? (
          <p className="mt-8 text-sm text-muted-foreground">{loadError}</p>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-surface">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Goal</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/campaigns/${c.slug}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {c.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {formatMoney(c.goal_amount, (c.currency as CurrencyCode) || "USD")}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-muted-foreground">
                      No campaigns found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </Section>
  );
}
