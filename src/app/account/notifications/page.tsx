import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { NotificationsForm } from "./notifications-form";

export const metadata: Metadata = { title: "Notification settings" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  let initial = {
    campaign_updates: true,
    donation_receipts: true,
    product_announcements: true,
  };

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("notification_preferences")
          .select("campaign_updates, donation_receipts, product_announcements")
          .eq("user_id", user.id)
          .maybeSingle();
        if (data) {
          initial = {
            campaign_updates: Boolean(data.campaign_updates),
            donation_receipts: Boolean(data.donation_receipts),
            product_announcements: Boolean(data.product_announcements),
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose which email updates you want associated with your account.
        </p>
        <NotificationsForm initial={initial} />
      </Container>
    </Section>
  );
}
