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
import { CATEGORIES } from "@/data/campaigns";
import { Check, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  "Eligibility",
  "Basics",
  "Story",
  "Goal",
  "Beneficiary",
  "Review",
];

export function CampaignWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "",
    shortDescription: "",
    story: "",
    goal: "",
    beneficiaryName: "",
    organizerName: "",
    location: "",
  });

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function next() {
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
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
            Your campaign was <strong>not published</strong>. An admin must approve it and complete
            identity verification before it can appear on Explore.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            This is a frontend demo — nothing was saved to a database.
          </p>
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
          Demo wizard — no files or identity documents are uploaded
        </Badge>
        <h1 className="font-display text-3xl font-bold">Start a campaign</h1>
        <p className="mt-2 text-muted-foreground">
          Submitting does not make your campaign public. Manual approval is required.
        </p>

        {/* Steps */}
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
                    You must be able to provide accurate beneficiary information. Campaigns that
                    mislead donors will be rejected. Foreign donations are not supported in the MVP.
                  </p>
                </div>
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                  <li>You confirm the story is truthful to the best of your knowledge.</li>
                  <li>You understand approval is required before public listing.</li>
                  <li>You will not upload sensitive documents in this demo UI.</li>
                </ul>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <Input
                  label="Campaign title"
                  required
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Clear, specific title"
                />
                <Select
                  label="Category"
                  required
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  placeholder="Select category"
                  options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
                />
                <Textarea
                  label="Short description"
                  required
                  value={form.shortDescription}
                  onChange={(e) => update("shortDescription", e.target.value)}
                  placeholder="1–2 sentences for cards and search"
                  hint="Shown on campaign cards"
                />
              </div>
            )}

            {step === 2 && (
              <Textarea
                label="Campaign story"
                required
                value={form.story}
                onChange={(e) => update("story", e.target.value)}
                placeholder="Explain the need, how funds will be used, and your timeline"
                className="min-h-[200px]"
              />
            )}

            {step === 3 && (
              <div className="space-y-4">
                <Input
                  label="Fundraising goal (INR)"
                  type="number"
                  min={1}
                  required
                  value={form.goal}
                  onChange={(e) => update("goal", e.target.value)}
                  placeholder="e.g. 250000"
                />
                <p className="text-xs text-muted-foreground">
                  Goals are in Indian Rupees. FundUs does not charge platform commission.
                </p>
                <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                  Image upload UI placeholder — select a cover image in a later phase with storage.
                </div>
              </div>
            )}

            {step === 4 && (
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
                  label="Location"
                  required
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="City, State"
                />
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3 text-sm">
                <h2 className="font-display text-lg font-semibold">Review before submit</h2>
                <dl className="space-y-2 rounded-xl bg-background p-4">
                  {[
                    ["Title", form.title || "—"],
                    ["Category", form.category || "—"],
                    ["Goal", form.goal ? `₹${form.goal}` : "—"],
                    ["Beneficiary", form.beneficiaryName || "—"],
                    ["Location", form.location || "—"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-muted-foreground">
                  After submit, status will be <strong>pending</strong>. It will not appear on
                  public Explore until approved.
                </p>
              </div>
            )}

            <div className="flex justify-between gap-3 border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={back} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button type="button" onClick={next}>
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
