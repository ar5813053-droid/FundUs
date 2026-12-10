import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Settings, Shield, History, Bookmark, ClipboardCheck, Briefcase } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { signOut } from "@/app/actions/auth";

export const metadata: Metadata = { title: "My account" };
export const dynamic = "force-dynamic";

const links = [
  { href: "/account/settings", label: "Account & location settings", icon: Settings },
  { href: "/account/security", label: "Security", icon: Shield },
  { href: "/account/campaigns", label: "My campaigns", icon: Briefcase },
  { href: "/account/donations", label: "My donation submissions", icon: History },
  { href: "/creator/donations", label: "Review donations (creator)", icon: ClipboardCheck },
  { href: "/account/saved", label: "Saved campaigns", icon: Bookmark },
  { href: "/start-campaign", label: "Start a campaign", icon: Heart },
];

export default async function AccountPage() {
  let name = "User";
  let email = "";
  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        email = user.email ?? "";
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();
        name = profile?.full_name || user.user_metadata?.full_name || "User";
      }
    } catch {
      /* ignore */
    }
  }

  return (
    <Section>
      <Container className="max-w-3xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">My account</h1>
            <p className="mt-1 text-muted-foreground">Manage your FundUs profile and activity.</p>
          </div>
          <Badge variant="info">Signed in</Badge>
        </div>
        <Card className="mt-8">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-lg font-bold text-primary">
              {name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>
          </CardContent>
        </Card>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              <Card hover className="h-full p-4">
                <div className="flex items-center gap-3">
                  <l.icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{l.label}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <form action={signOut} className="mt-8">
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </Container>
    </Section>
  );
}
