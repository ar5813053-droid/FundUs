"use client";

import { useState } from "react";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CountrySelect } from "@/components/ui/country-select";
import { CATEGORIES } from "@/data/campaigns";
import { CURRENCIES } from "@/data/countries";
import { Check, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Eligibility", "Basics", "Story & media", "Goal", "Payment", "Beneficiary", "Review"];

export function CampaignWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [country, setCountry] = useState("");
  const [mediaNames, setMediaNames] = useState<string[]>([]);
  const [form, setForm] = useState({
    title: "",
    category: "",
    shortDescription: "",
    story: "",
    goal: "",
    currency: "USD",
    beneficiaryName: "",
    organizerName: "",
    location: "",
    providerName: "",
    paymentLink: "",
    method: "",
    recipientDisplayName: "",
    instructions: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  if (submitted) {
    return (
      <Section>
        <Container className="max-w-lg text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success-light text-success">
            <Check className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold">Submitted for review</h1>
          <p className="mt-3 text-muted-foreground">
            Your campaign is <strong>not published</strong>. Admin approval and identity verification are
            required before public listing. Payment details will be shown to donors only after approval.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Demo only — nothing was saved to a database.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/account">
              <Button variant="outline">Go to account</Button>
            </Link>
            <Link href="/">
              <Button>Back home</Button>
            </Link>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="max-w-2xl">
        <Badge variant="info" className="mb-4">
          Demo wizard — uploads stay in the browser
        </Badge>
        <h1 className="font-display text-3xl font-bold">Start a campaign</h1>
        <p className="mt-2 text-muted-foreground">
          Global crowdfunding — choose your currency and payment instructions. Submitting does not make
          the campaign public.
        </p>
        <ol className="mt-8 flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                i === step
                  ? "bg-primary text-white"
                  : i < step
                    ? "bg-primary-light text-primary"
                    : "bg-background text-muted-foreground"
              )}
            >
              {i + 1}. {label}
            </li>
          ))}
        </ol>

        <Card className="mt-8">
          <CardContent className="space-y-5 p-6">
            {step === 0 && (
              <div className="space-y-4">
                <div className="flex gap-3 rounded-xl bg-info-light p-4 text-sm text-info">
                  <Info className="h-5 w-5 shrink-0" />
                  <p>
                    FundUs does not process payments. You provide payment links or instructions. Only
                    verified donation proofs count toward your raised total.
                  </p>
                </div>
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  <li>Your story must be truthful to the best of your knowledge.</li>
                  <li>Public listing requires admin approval.</li>
                  <li>Private residential addresses are never shown on campaign pages.</li>
                </ul>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <Input label="Campaign title" required value={form.title} onChange={(e) => update("title", e.target.value)} />
                <Select
                  label="Category"
                  required
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  placeholder="Select category"
                  options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
                />
                <CountrySelect value={country} onChange={setCountry} label="Campaign country" required />
                <Textarea
                  label="Short description"
                  required
                  value={form.shortDescription}
                  onChange={(e) => update("shortDescription", e.target.value)}
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <Textarea
                  label="Campaign story"
                  required
                  value={form.story}
                  onChange={(e) => update("story", e.target.value)}
                  className="min-h-[160px]"
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">Images / videos</label>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
                    onChange={(e) =>
                      setMediaNames(Array.from(e.target.files ?? []).map((f) => f.name))
                    }
                  />
                  {mediaNames.length > 0 ? (
                    <ul className="text-xs text-muted-foreground">
                      {mediaNames.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Multiple media supported. Demo only — files are not uploaded to a server.
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <Select
                  label="Campaign currency"
                  required
                  value={form.currency}
                  onChange={(e) => update("currency", e.target.value)}
                  options={CURRENCIES.map((c) => ({
                    value: c.code,
                    label: `${c.code} (${c.symbol}) — ${c.name}`,
                  }))}
                />
                <Input
                  label="Fundraising goal"
                  type="number"
                  min={1}
                  required
                  value={form.goal}
                  onChange={(e) => update("goal", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Goal is in the selected currency only. FundUs never mixes currencies into one total.
                </p>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <Input
                  label="Payment provider name"
                  required
                  value={form.providerName}
                  onChange={(e) => update("providerName", e.target.value)}
                  placeholder="e.g. PayPal, UPI, Bank transfer"
                />
                <Input
                  label="Supported payment method"
                  required
                  value={form.method}
                  onChange={(e) => update("method", e.target.value)}
                  placeholder="e.g. Card link, bank transfer"
                />
                <Input
                  label="Recipient / account display name"
                  required
                  value={form.recipientDisplayName}
                  onChange={(e) => update("recipientDisplayName", e.target.value)}
                />
                <Input
                  label="Payment link (optional)"
                  value={form.paymentLink}
                  onChange={(e) => update("paymentLink", e.target.value)}
                  placeholder="https://"
                />
                <Textarea
                  label="Instructions for donors"
                  value={form.instructions}
                  onChange={(e) => update("instructions", e.target.value)}
                  placeholder="How should donors complete payment?"
                />
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium">QR code (optional)</label>
                  <input type="file" accept="image/*" className="block w-full text-sm" />
                </div>
                <div className="rounded-xl border border-border bg-background p-4 text-sm">
                  <p className="font-medium">Donor preview</p>
                  <p className="mt-1 text-muted-foreground">
                    Donors will choose an amount on FundUs, see these instructions, pay externally, then
                    submit proof. Links may not pre-fill amounts.
                  </p>
                  <p className="mt-2 text-xs">
                    Pay to: <strong>{form.recipientDisplayName || "—"}</strong> via{" "}
                    {form.providerName || "—"}
                  </p>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <Input
                  label="Beneficiary name"
                  required
                  value={form.beneficiaryName}
                  onChange={(e) => update("beneficiaryName", e.target.value)}
                />
                <Input
                  label="Organizer name"
                  required
                  value={form.organizerName}
                  onChange={(e) => update("organizerName", e.target.value)}
                />
                <Input
                  label="Public location label"
                  required
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="City, Country"
                  hint="Do not enter full street address — public pages show this label only"
                />
              </div>
            )}

            {step === 6 && (
              <div className="space-y-3 text-sm">
                <h2 className="font-display text-lg font-semibold">Review</h2>
                <dl className="space-y-2 rounded-xl bg-background p-4">
                  {[
                    ["Title", form.title || "—"],
                    ["Currency", form.currency],
                    ["Goal", form.goal || "—"],
                    ["Payment", form.providerName || "—"],
                    ["Beneficiary", form.beneficiaryName || "—"],
                    ["Location", form.location || "—"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-right font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-muted-foreground">
                  After submit, status is <strong>pending</strong>. Not listed on Explore until approved.
                </p>
              </div>
            )}

            <div className="flex justify-between gap-3 border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" onClick={() => setSubmitted(true)}>
                  Submit for review
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
