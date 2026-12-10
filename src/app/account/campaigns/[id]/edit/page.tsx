import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { getOwnedCampaignForEdit } from "@/lib/data/campaigns";
import {
  campaignStatusBadgeVariant,
  campaignStatusLabel,
  canCreatorEditCampaign,
} from "@/lib/status-map";
import type { DbCampaignStatus } from "@/types/database";
import { CampaignEditForm } from "./edit-form";

export const metadata: Metadata = { title: "Edit campaign" };
export const dynamic = "force-dynamic";

export default async function EditCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!hasSupabaseEnv()) {
    return (
      <Section>
        <Container className="max-w-2xl">
          <p className="text-muted-foreground">Editing is unavailable without Supabase.</p>
        </Container>
      </Section>
    );
  }

  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=/account/campaigns/${id}/edit`);

  const campaign = await getOwnedCampaignForEdit(user.id, id);
  if (!campaign) notFound();

  const status = campaign.status as DbCampaignStatus;
  if (!canCreatorEditCampaign(status)) {
    return (
      <Section>
        <Container className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold">{campaign.title}</h1>
          <Badge className="mt-3" variant={campaignStatusBadgeVariant(status)}>
            {campaignStatusLabel(status)}
          </Badge>
          <p className="mt-4 text-sm text-muted-foreground">
            {status === "paused"
              ? "This campaign is suspended and cannot be edited."
              : "This campaign cannot be edited in its current status."}
          </p>
          <Link href="/account/campaigns" className="mt-6 inline-block text-sm text-primary hover:underline">
            ← My campaigns
          </Link>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Edit campaign</h1>
          <Badge variant={campaignStatusBadgeVariant(status)}>
            {campaignStatusLabel(status)}
          </Badge>
        </div>
        <p className="mb-8 text-sm text-muted-foreground">
          Changes save to your campaign. Publishing still requires admin approval when status is
          draft or rejected. Editing a published campaign does not remove it from public view.
        </p>
        <CampaignEditForm campaign={campaign} userId={user.id} />
        <p className="mt-8 text-center text-sm text-muted-foreground">
          <Link href="/account/campaigns" className="text-primary hover:underline">
            ← My campaigns
          </Link>
        </p>
      </Container>
    </Section>
  );
}
