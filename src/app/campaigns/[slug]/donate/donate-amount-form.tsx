"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Campaign } from "@/types";
import { Container, Section } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";

const SUGGESTIONS: Record<string, number[]> = {
  INR: [500, 1000, 2000, 5000],
  USD: [10, 25, 50, 100],
  GBP: [10, 20, 50, 100],
  EUR: [10, 25, 50, 100],
  CAD: [15, 30, 50, 100],
  AUD: [15, 30, 50, 100],
  JPY: [1000, 3000, 5000, 10000],
  AED: [25, 50, 100, 200],
};

export function DonateAmountForm({ campaign }: { campaign: Campaign }) {
  const router = useRouter();
  const suggestions = SUGGESTIONS[campaign.currency] ?? [10, 25, 50, 100];
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  function continuePay() {
    const n = Number(amount);
    if (!amount || Number.isNaN(n) || n <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (campaign.currency === "JPY" && !Number.isInteger(n)) {
      setError("JPY amounts must be whole numbers.");
      return;
    }
    setError("");
    const q = new URLSearchParams({ amount: String(n) });
    router.push(`/campaigns/${campaign.slug}/donate/pay?${q.toString()}`);
  }

  return (
    <Section>
      <Container className="max-w-lg">
        <Link href={`/campaigns/${campaign.slug}`} className="text-sm text-primary hover:underline">
          ← Back to campaign
        </Link>
        <Card className="mt-6 overflow-hidden">
          <div className="relative aspect-[21/9] bg-primary-light">
            <Image src={campaign.imageUrl} alt="" fill className="object-cover" sizes="512px" />
          </div>
          <CardContent className="space-y-5 p-6">
            <div>
              <h1 className="font-display text-xl font-bold">{campaign.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                by {campaign.organizerName} · Currency: {campaign.currency}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Suggested amounts</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setAmount(String(s));
                      setError("");
                    }}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    {formatMoney(s, campaign.currency)}
                  </button>
                ))}
              </div>
            </div>
            <Input
              label={`Custom amount (${campaign.currency})`}
              type="number"
              min={0}
              step={campaign.currency === "JPY" ? 1 : 0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={error}
              placeholder="0"
              required
            />
            <Button type="button" className="w-full" size="lg" onClick={continuePay}>
              Continue
            </Button>
            <p className="text-xs text-muted-foreground">
              You will see the organizer&apos;s payment instructions next. FundUs does not charge a
              platform fee and does not process the payment itself.
            </p>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
