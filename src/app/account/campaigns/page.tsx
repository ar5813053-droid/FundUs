import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Briefcase, Plus, Pencil, ExternalLink } from "lucide-react";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { listMyCampaigns } from "@/lib/data/campaigns";
import {
  campaignStatusBadgeVariant,
  campaignStatusLabel,
  canCreatorEditCampaign,
  isPublicCampaign,
} from "@/lib/status-map";
import { formatMoney } from "@/lib/utils";
import { CampaignsRealtime } from "@/components/account/campaigns-realtime";
import type { DbCampaignStatus } from "@/types/database";

export const metadata: Metadata = { title: "My campaigns" };
export const dynamic = "force-dynamic";

export default async function MyCampaignsPage() {
  if (!hasSupabaseEnv()) {
    return (
      <Section>
        <Container className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold">My campaigns</h1>
          <p className="mt-4 text-muted-foreground">
            Campaign management is unavailable until Supabase is configured.
          </p>
        </Container>
      </Section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?next=/account/campaigns");

  let campaigns: Awaited<ReturnType<typeof listMyCampaigns>> = [];
  let loadError: string | null = null;
  try {
    campaigns = await listMyCampaigns(user.id);
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not load campaigns.";
  }

  return (
    <Section>
      <Container className="max-w-3xl">
        <CampaignsRealtime userId={user.id} />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-primary">
              <Briefcase className="h-4 w-4" />
              Account
            </p>
            <h1 className="font-display text-3xl font-bold">My campaigns</h1>
            <p className="mt-1 text-muted-foreground">
              Track review status and edit campaigns you created.
            </p>
          </div>
          <Link href="/start-campaign">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Start a campaign
            </Button>
          </Link>
        </div>

        {loadError && (
          <Card className="mt-8 border-error/30 bg-error-light/40">
            <CardContent className="p-4 text-sm text-error">{loadError}</CardContent>
          </Card>
        )}

        {!loadError && campaigns.length === 0 && (
          <Card className="mt-10">
            <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">You haven&apos;t created any campaigns yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Start a campaign to raise support. Submissions are reviewed before publishing.
                </p>
              </div>
              <Link href="/start-campaign">
                <Button>Start a campaign</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <ul className="mt-8 space-y-4">
          {campaigns.map((c) => {
            const status = c.status as DbCampaignStatus;
            const editable = canCreatorEditCampaign(status);
            const publicView = isPublicCampaign(status);
            return (
              <li key={c.id}>
                <Card className="overflow-hidden">
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-background sm:h-20 sm:w-28">
                      {c.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.imageUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          No media
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-semibold text-foreground">{c.title}</h2>
                        <Badge variant={campaignStatusBadgeVariant(status)}>
                          {campaignStatusLabel(status)}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {c.summary || "No short description."}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Goal {formatMoney(c.goal_amount, c.currency)} · Created{" "}
                        {new Date(c.created_at).toLocaleDateString()}
                        {c.updated_at
                          ? ` · Updated ${new Date(c.updated_at).toLocaleDateString()}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {editable && (
                        <Link href={`/account/campaigns/${c.id}/edit`}>
                          <Button variant="outline" size="sm" className="gap-1.5">
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </Link>
                      )}
                      {publicView && (
                        <Link href={`/campaigns/${c.slug}`}>
                          <Button variant="ghost" size="sm" className="gap-1.5">
                            <ExternalLink className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          <Link href="/account" className="text-primary hover:underline">
            ← Back to account
          </Link>
        </p>
      </Container>
    </Section>
  );
}
