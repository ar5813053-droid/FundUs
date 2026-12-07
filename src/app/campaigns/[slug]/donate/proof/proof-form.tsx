"use client";

import { useState } from "react";
import Link from "next/link";
import type { Campaign } from "@/types";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { submitDonationProof } from "@/app/actions/donations";

export function ProofForm({
  campaign,
  defaultAmount,
}: {
  campaign: Campaign;
  defaultAmount?: number;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("campaignId", campaign.id);
    fd.set("campaignSlug", campaign.slug);
    fd.set("currency", campaign.currency);
    const result = await submitDonationProof(fd);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <Section>
        <Container className="max-w-lg text-center">
          <h1 className="font-display text-2xl font-bold">Proof submitted — awaiting verification</h1>
          <p className="mt-3 text-muted-foreground">
            This is <strong>not</strong> a successful donation confirmation. A campaign creator or
            authorized reviewer must verify your payment before it counts toward the raised amount.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/account/donations">
              <Button variant="outline">View my donations</Button>
            </Link>
            <Link href={`/campaigns/${campaign.slug}`}>
              <Button>Back to campaign</Button>
            </Link>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Submit payment proof</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Campaign: {campaign.title} · {campaign.currency}
        </p>
        <Card className="mt-6">
          <CardContent className="p-6">
            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && (
                <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <p className="rounded-lg bg-info-light px-3 py-2 text-xs text-info">
                You must be signed in to upload a private receipt.{" "}
                <Link href="/sign-in" className="font-medium underline">
                  Sign in
                </Link>{" "}
                if you have not already.
              </p>
              <Input label="Your name" name="name" required autoComplete="name" />
              <Input label="Email" name="email" type="email" required autoComplete="email" />
              <Input label="Transaction / reference ID" name="txid" required />
              <Input
                label={`Amount paid (${campaign.currency})`}
                name="amount"
                type="number"
                required
                min={0}
                step="any"
                defaultValue={defaultAmount}
              />
              <Input label="Payment date" name="date" type="date" required />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Receipt / screenshot</label>
                <input
                  type="file"
                  name="receipt"
                  accept="image/*,.pdf"
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
                />
                {fileName && <p className="text-xs text-muted-foreground">Selected: {fileName}</p>}
                <p className="text-xs text-muted-foreground">Images or PDF · max 8MB · private storage</p>
              </div>
              <Textarea label="Message to organizer (optional)" name="message" />
              <Button type="submit" className="w-full" loading={loading}>
                Submit for verification
              </Button>
            </form>
          </CardContent>
        </Card>
        {defaultAmount != null && (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Suggested amount from previous step: {formatMoney(defaultAmount, campaign.currency)}
          </p>
        )}
      </Container>
    </Section>
  );
}
