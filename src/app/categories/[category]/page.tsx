import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Container, Section } from "@/components/ui/container";
import { CATEGORIES, getCampaignsByCategory } from "@/data/campaigns";
import type { CampaignCategory } from "@/types";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const meta = CATEGORIES.find((c) => c.id === category);
  return {
    title: meta ? `${meta.label} campaigns` : "Category",
    description: meta?.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const meta = CATEGORIES.find((c) => c.id === category);
  if (!meta) notFound();

  const campaigns = getCampaignsByCategory(category as CampaignCategory);

  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{meta.label}</h1>
        <p className="mt-2 text-muted-foreground">{meta.description}</p>
        {campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns in this category yet"
            description="Check back later or explore other categories."
            action={
              <Link href="/explore">
                <Button variant="outline">Explore all</Button>
              </Link>
            }
          />
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
