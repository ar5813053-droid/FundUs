import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  Shield,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/ui/container";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORIES } from "@/data/campaigns";
import { listPublishedCampaignsResult } from "@/lib/data/campaigns";
import type { Campaign } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredResult = await listPublishedCampaignsResult();
  const featured: Campaign[] = featuredResult.ok
    ? featuredResult.campaigns.slice(0, 3).map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        shortDescription: c.shortDescription,
        story: c.story,
        category: c.category as Campaign["category"],
        goal: c.goal,
        raised: c.raised,
        currency: c.currency,
        countryCode: c.countryCode,
        media: c.media,
        imageUrl: c.imageUrl,
        beneficiaryName: c.beneficiaryName,
        organizerName: c.organizerName,
        location: c.location,
        status: "approved",
        verified: c.verified,
        createdAt: c.createdAt,
        payment: c.payment,
        verifiedDonationCount: c.verifiedDonationCount,
      }))
    : [];
  const featuredError = featuredResult.ok ? null : featuredResult.error;
  if (featuredError) {
    console.error("Home featured campaigns failed:", featuredError);
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary-light/60 to-background">
        <Container className="relative py-16 sm:py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              0% platform commission · Global crowdfunding
            </p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
              Raise funds with trust. Give with confidence.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg text-balance">
              Welcome to FundUs — a global crowdfunding platform with <strong>0% platform commission</strong>.
              Anyone can submit a campaign; we manually review and verify before it goes public. Donors support
              organizers through their payment instructions, and only verified donations count toward raised totals.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/explore">
                <Button size="lg" className="min-w-[180px]">
                  Explore campaigns
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/start-campaign">
                <Button size="lg" variant="outline" className="min-w-[180px]">
                  Start a campaign
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              Sample campaigns below are demo data only. No real payments are processed on this site.
            </p>
          </div>
        </Container>
      </section>

      {/* Featured */}
      <Section>
        <Container>
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Featured campaigns</h2>
              <p className="mt-1 text-muted-foreground">
                Published campaigns with verified-only fundraising totals
              </p>
            </div>
            <Link href="/explore" className="text-sm font-medium text-primary hover:underline">
              View all →
            </Link>
          </div>
          {featuredError ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center">
              <p className="font-medium text-foreground">Featured campaigns could not be loaded</p>
              <p className="mt-2 text-sm text-muted-foreground">
                The rest of this page is still available. Please try Explore later, or refresh.
              </p>
              <Link href="/explore" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
                Go to Explore
              </Link>
            </div>
          ) : featured.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center">
              <p className="font-medium text-foreground">No published campaigns yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                New campaigns appear here after review and publication. You can still explore how FundUs works
                or submit a campaign for review.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Link href="/start-campaign">
                  <Button>Start a campaign</Button>
                </Link>
                <Link href="/how-it-works">
                  <Button variant="outline">How it works</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((c) => (
                <CampaignCard key={c.id} campaign={c} />
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* Categories */}
      <Section className="bg-surface border-y border-border">
        <Container>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Browse by category</h2>
          <p className="mt-1 text-muted-foreground">Find causes that matter to you</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.id}`}>
                <Card hover className="h-full p-5">
                  <h3 className="font-semibold text-foreground">{cat.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{cat.description}</p>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* How it works */}
      <Section id="how">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">How FundUs works</h2>
            <p className="mt-2 text-muted-foreground">
              Simple steps. Clear expectations. Manual approval before anything is public.
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Users,
                title: "1. Submit a campaign",
                body: "Anyone can create a campaign with a clear story, goal, and beneficiary details.",
              },
              {
                icon: Shield,
                title: "2. Manual review",
                body: "Our team reviews identity and campaign details before the page can go public.",
              },
              {
                icon: HeartHandshake,
                title: "3. Share & receive support",
                body: "Approved campaigns can be shared. Supporters follow organizer payment instructions, then submit proof for verification.",
              },
            ].map((step) => (
              <div key={step.title} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Trust */}
      <Section className="border-y border-border bg-surface">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Why people trust FundUs</h2>
              <ul className="mt-6 space-y-4">
                {[
                  {
                    icon: Wallet,
                    title: "0% platform commission",
                    body: "FundUs does not take a cut of donations. Payment gateway fees may still apply on external links.",
                  },
                  {
                    icon: BadgeCheck,
                    title: "Manual verification",
                    body: "Campaigns are reviewed before public listing. Verification status is shown when available.",
                  },
                  {
                    icon: Shield,
                    title: "Clear expectations",
                    body: "Campaigns can use different currencies. Ads never interrupt donation flows.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <Card className="bg-primary text-white">
              <CardContent className="space-y-4 p-8">
                <h3 className="font-display text-xl font-bold">Transparency first</h3>
                <p className="text-sm text-white/90">
                  We do not invent donation totals or verified-user counts. Demo campaigns are
                  clearly labelled. Live product metrics will only appear when backed by real data.
                </p>
                <Link href="/trust-safety">
                  <Button variant="secondary" className="mt-2">
                    Read Trust & Safety
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>

      {/* CTA */}
      <Section>
        <Container>
          <div className="rounded-2xl border border-border bg-gradient-to-br from-primary-light to-background px-6 py-12 text-center sm:px-12">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Ready to start a campaign?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Submit your story for review. Public visibility only happens after admin approval
              and identity verification.
            </p>
            <Link href="/start-campaign" className="mt-6 inline-block">
              <Button size="lg">
                Start a campaign
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
