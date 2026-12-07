import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Share2, ShieldCheck, Flag, User } from "lucide-react";
import { getCampaignBySlug, getApprovedCampaigns, CATEGORIES } from "@/data/campaigns";
import { Container, Section } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { MediaCarousel } from "@/components/campaign/media-carousel";
import { FundraisingProgress } from "@/components/campaign/fundraising-progress";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getApprovedCampaigns().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign || campaign.status !== "approved") return { title: "Campaign" };
  return { title: campaign.title, description: campaign.shortDescription };
}

export default async function CampaignDetailPage({ params }: Props) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign || campaign.status !== "approved") notFound();

  const categoryLabel =
    CATEGORIES.find((c) => c.id === campaign.category)?.label ?? campaign.category;
  const related = getApprovedCampaigns()
    .filter((c) => c.id !== campaign.id && c.category === campaign.category)
    .slice(0, 3);

  return (
    <>
      <Section className="pb-8 pt-8 sm:pt-12">
        <Container>
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <MediaCarousel media={campaign.media} title={campaign.title} />
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">{categoryLabel}</Badge>
                <Badge variant="outline">{campaign.currency}</Badge>
                {campaign.verified ? (
                  <Badge variant="success" className="gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    Identity verified
                  </Badge>
                ) : (
                  <Badge variant="warning">Verification pending</Badge>
                )}
                <Badge variant="outline">Demo campaign</Badge>
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {campaign.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  By {campaign.organizerName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {campaign.location}
                </span>
              </div>
              <div>
                {campaign.story.split("\n\n").map((para, i) => (
                  <p key={i} className="mb-4 leading-relaxed text-foreground/90">
                    {para}
                  </p>
                ))}
              </div>
              {campaign.updates && campaign.updates.length > 0 && (
                <div className="space-y-4 border-t border-border pt-8">
                  <h2 className="font-display text-xl font-semibold">Updates</h2>
                  {campaign.updates.map((u) => (
                    <Card key={u.id}>
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">{u.createdAt}</p>
                        <h3 className="mt-1 font-semibold">{u.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{u.body}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <Card className="shadow-md">
                  <CardContent className="space-y-5 p-6">
                    <FundraisingProgress
                      raised={campaign.raised}
                      goal={campaign.goal}
                      currency={campaign.currency}
                      donationCount={campaign.verifiedDonationCount}
                    />
                    <p className="text-xs text-muted-foreground">
                      Beneficiary:{" "}
                      <strong className="text-foreground">{campaign.beneficiaryName}</strong>
                    </p>
                    <Link href={`/campaigns/${campaign.slug}/donate`} className="block">
                      <Button className="w-full" size="lg">
                        Donate
                      </Button>
                    </Link>
                    <p className="text-center text-xs text-muted-foreground">
                      FundUs charges <strong>0% platform commission</strong>. You pay the campaign
                      organizer through their payment instructions. Only verified donations increase
                      the raised total.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" type="button">
                        <Share2 className="h-4 w-4" />
                        Share
                      </Button>
                      <Button variant="ghost" size="icon" type="button" aria-label="Report campaign">
                        <Flag className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="space-y-2 p-4 text-sm">
                    <h3 className="font-semibold">Transparency</h3>
                    <p className="text-muted-foreground">
                      Demo campaign. FundUs does not process or hold donations. Payment happens with
                      the organizer; you then submit proof for manual verification.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </aside>
          </div>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section className="border-t border-border bg-surface">
          <Container>
            <h2 className="font-display text-2xl font-bold">Related campaigns</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <CampaignCard key={c.id} campaign={c} />
              ))}
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
