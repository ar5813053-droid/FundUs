import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { UnsaveButton } from "./unsave-button";

export const metadata: Metadata = { title: "Saved campaigns" };
export const dynamic = "force-dynamic";

type SavedItem = { id: string; campaignId: string; title: string; slug: string };

export default async function SavedPage() {
  const items: SavedItem[] = [];
  let loadError: string | null = null;

  if (!hasSupabaseEnv()) {
    loadError = "Saved campaigns are unavailable right now.";
  } else {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        loadError = "Sign in to view saved campaigns.";
      } else {
        const { data, error } = await supabase
          .from("saved_campaigns")
          .select("id, campaign_id, campaigns(title, slug)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) {
          console.error(error.message);
          loadError =
            "Could not load saved campaigns. If this continues, the saved_campaigns table may need to be created.";
        } else {
          for (const row of (data ?? []) as Array<Record<string, unknown>>) {
            const c = row.campaigns as { title?: string; slug?: string } | null;
            items.push({
              id: String(row.id),
              campaignId: String(row.campaign_id),
              title: c?.title ?? "Campaign",
              slug: c?.slug ?? "",
            });
          }
        }
      }
    } catch (e) {
      console.error(e);
      loadError = "Could not load saved campaigns.";
    }
  }

  return (
    <Section>
      <Container>
        <h1 className="font-display text-2xl font-bold">Saved campaigns</h1>
        {loadError ? (
          <p className="mt-8 rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
            {loadError}
          </p>
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing saved yet"
            description="When you save a campaign, it will appear here."
            action={
              <Link href="/explore">
                <Button variant="outline">Browse campaigns</Button>
              </Link>
            }
          />
        ) : (
          <ul className="mt-8 space-y-3">
            {items.map((item) => (
              <li key={item.id}>
                <Card>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      {item.slug ? (
                        <Link
                          href={`/campaigns/${item.slug}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <span className="font-medium">{item.title}</span>
                      )}
                    </div>
                    <UnsaveButton campaignId={item.campaignId} />
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}
