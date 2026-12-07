import type { Metadata } from "next";
import Link from "next/link";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES } from "@/data/campaigns";
import { listPublishedCampaigns } from "@/lib/data/campaigns";
import type { Campaign } from "@/types";

export const metadata: Metadata = {
  title: "Explore campaigns",
  description: "Browse published crowdfunding campaigns on FundUs.",
};

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const list = await listPublishedCampaigns();
  const campaigns: Campaign[] = list.map((c) => ({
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
    endDate: c.endDate,
    payment: c.payment,
    verifiedDonationCount: c.verifiedDonationCount,
  }));

  return (
    <Section>
      <Container>
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Explore campaigns</h1>
          <p className="mt-2 text-muted-foreground">
            Only published campaigns appear here. Totals include verified donations only.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge variant="primary">All</Badge>
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/categories/${c.id}`}>
              <Badge variant="outline" className="cursor-pointer hover:bg-primary-light hover:text-primary">
                {c.label}
              </Badge>
            </Link>
          ))}
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <CampaignCard key={c.id} campaign={c} />
          ))}
        </div>
        {campaigns.length === 0 && (
          <p className="mt-10 text-center text-sm text-muted-foreground">No published campaigns yet.</p>
        )}
      </Container>
    </Section>
  );
}
