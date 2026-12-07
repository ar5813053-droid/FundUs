import Link from "next/link";
import Image from "next/image";
import { MapPin, ShieldCheck } from "lucide-react";
import type { Campaign } from "@/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCompactMoney, percentRaised } from "@/lib/utils";
import { CATEGORIES } from "@/data/campaigns";

export function CampaignCard({ campaign }: { campaign: Campaign }) {
  const pct = percentRaised(campaign.raised, campaign.goal);
  const categoryLabel = CATEGORIES.find((c) => c.id === campaign.category)?.label ?? campaign.category;

  return (
    <Card hover className="overflow-hidden">
      <Link href={`/campaigns/${campaign.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-primary-light">
          <Image
            src={campaign.imageUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <Badge variant="primary">{categoryLabel}</Badge>
            <Badge variant="outline" className="bg-surface/90 backdrop-blur">
              {campaign.currency}
            </Badge>
            {campaign.verified && (
              <Badge variant="success" className="gap-1">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
        </div>
        <div className="space-y-3 p-4">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-foreground">
            {campaign.title}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">{campaign.shortDescription}</p>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{campaign.location}</span>
          </div>
          <Progress value={pct} />
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <p>
              <span className="font-semibold text-foreground">
                {formatCompactMoney(campaign.raised, campaign.currency)}
              </span>
              <span className="text-muted-foreground"> raised</span>
            </p>
            <p className="text-muted-foreground">
              of {formatCompactMoney(campaign.goal, campaign.currency)} · {pct}%
            </p>
          </div>
        </div>
      </Link>
    </Card>
  );
}
