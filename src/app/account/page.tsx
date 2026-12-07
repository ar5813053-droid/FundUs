import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Settings, Shield, History, Bookmark, ClipboardCheck } from "lucide-react";

export const metadata: Metadata = { title: "My account" };

const links = [
  { href: "/account/settings", label: "Account & location settings", icon: Settings },
  { href: "/account/security", label: "Security", icon: Shield },
  { href: "/account/donations", label: "My donation submissions", icon: History },
  { href: "/creator/donations", label: "Review donations (creator)", icon: ClipboardCheck },
  { href: "/account/saved", label: "Saved campaigns", icon: Bookmark },
  { href: "/start-campaign", label: "Start a campaign", icon: Heart },
];

export default function AccountPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">My account</h1>
            <p className="mt-1 text-muted-foreground">Demo user session — not connected to a backend.</p>
          </div>
          <Badge variant="info">Simulated sign-in</Badge>
        </div>
        <Card className="mt-8">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-lg font-bold text-primary">
              DU
            </div>
            <div>
              <p className="font-semibold">Demo User</p>
              <p className="text-sm text-muted-foreground">demo@example.com</p>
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
        <div className="mt-8">
          <Link href="/">
            <Button variant="outline">Sign out (return home)</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}
