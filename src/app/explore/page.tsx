import type { Metadata } from "next";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Container, Section } from "@/components/ui/container";
import { getApprovedCampaigns, CATEGORIES } from "@/data/campaigns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Explore campaigns",
  description: "Browse approved crowdfunding campaigns on FundUs.",
};

export default function ExplorePage() {
  const campaigns = getApprovedCampaigns();

  return (
    <Section>
      <Container>
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Explore campaigns</h1>
          <p className="mt-2 text-muted-foreground">
            Only admin-approved campaigns appear here. All listings below are demo data.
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
      </Container>
    </Section>
  );
}
