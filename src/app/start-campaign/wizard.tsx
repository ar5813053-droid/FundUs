"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Info,
  ShieldCheck,
  X,
} from "lucide-react";
import { createCampaign } from "@/app/actions/campaigns";
import { CATEGORIES } from "@/data/campaigns";
import { getCountry } from "@/data/countries";
import { getCurrencyMeta } from "@/data/currencies";
import { CountrySelect } from "@/components/ui/country-select";
import { CurrencySelect } from "@/components/ui/currency-select";
import { cn } from "@/lib/utils";

const STEPS = [
  "Eligibility",
  "Campaign Basics",
  "Story & Media",
  "Fundraising Goal",
  "Payment Details",
  "Beneficiary",
  "Review",
] as const;

export function CampaignWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitWarnings, setSubmitWarnings] = useState<string[]>([]);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [country, setCountry] = useState("");
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);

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

  const progress = ((step + 1) / STEPS.length) * 100;
  const currencyMeta = getCurrencyMeta(form.currency);
  const countryMeta = getCountry(country);

  const mediaPreviews = useMemo(
    () =>
      mediaFiles.map((file) => ({
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file),
      })),
    [mediaFiles]
  );

  function validateStep(): boolean {
    setFieldError(null);
    if (step === 1) {
      if (!form.title.trim()) return fail("Enter a campaign title.");
      if (!form.category) return fail("Select a category.");
      if (!country) return fail("Select a country.");
      if (!form.shortDescription.trim()) return fail("Enter a short description.");
    }
    if (step === 2) {
      if (!form.story.trim()) return fail("Tell the campaign story.");
    }
    if (step === 3) {
      const goal = Number(form.goal);
      if (!form.currency) return fail("Select a currency.");
      if (!Number.isFinite(goal) || goal <= 0) return fail("Enter a fundraising goal greater than zero.");
    }
    if (step === 4) {
      if (!form.providerName.trim()) return fail("Enter a payment provider.");
      if (!form.method.trim()) return fail("Enter a payment method.");
      if (!form.recipientDisplayName.trim()) return fail("Enter the recipient display name.");
      if (form.paymentLink && !/^https?:\/\//i.test(form.paymentLink)) {
        return fail("Payment link must start with http:// or https://.");
      }
    }
    if (step === 5) {
      if (!form.beneficiaryName.trim()) return fail("Enter the beneficiary name.");
      if (!form.organizerName.trim()) return fail("Enter the organizer name.");
    }
    return true;
  }

  function fail(message: string) {
    setFieldError(message);
    return false;
  }

  function next() {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setFieldError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    if (submitting) return;
    if (!validateStep()) return;
    setSubmitting(true);
    setSubmitError(null);
    setSubmitWarnings([]);
    try {
      const fd = new FormData();
      fd.set("title", form.title);
      fd.set("category", form.category);
      fd.set("shortDescription", form.shortDescription);
      fd.set("story", form.story);
      fd.set("goal", form.goal);
      fd.set("currency", form.currency);
      fd.set("country", country);
      fd.set("location", form.location);
      fd.set("beneficiaryName", form.beneficiaryName);
      fd.set("organizerName", form.organizerName);
      fd.set("providerName", form.providerName);
      fd.set("method", form.method);
      fd.set("recipientDisplayName", form.recipientDisplayName);
      fd.set("paymentLink", form.paymentLink);
      fd.set("instructions", form.instructions);
      fd.set("submitForReview", "true");
      for (const file of mediaFiles) fd.append("media", file);
      if (qrFile) fd.set("qr", qrFile);

      const res = await createCampaign(fd);
      if (!res) {
        setSubmitError("Could not create campaign. Please try again.");
        return;
      }
      if (res.error) {
        setSubmitError(res.error);
        return;
      }
      if (!res.success) {
        setSubmitError("Could not create campaign. Please try again.");
        return;
      }
      setSubmitWarnings(res.warnings ?? []);
      setSubmitted(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("createCampaign client failure", {
        name: err instanceof Error ? err.name : "unknown",
        message,
      });
      if (/body|size|large|Payload|413/i.test(message)) {
        setSubmitError(
          "Upload is too large. Remove some media or use smaller files, then try again."
        );
      } else if (/fetch|network|Failed to fetch/i.test(message)) {
        setSubmitError("Network error while submitting. Check your connection and try again.");
      } else {
        setSubmitError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function onMediaChange(files: FileList | null) {
    if (!files) return;
    const next = [...mediaFiles, ...Array.from(files)].slice(0, 8);
    setMediaFiles(next);
  }

  function removeMedia(index: number) {
    setMediaFiles((files) => files.filter((_, i) => i !== index));
  }

  // Success
  if (submitted) {
    const hasWarnings = submitWarnings.length > 0;
    return (
      <div className="wizard-light min-h-[70vh] bg-[#F8FAFC] text-slate-900">
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <div
            className={cn(
              "mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full",
              hasWarnings ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
            )}
          >
            <Check className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {hasWarnings ? "Campaign created with warnings" : "Campaign submitted for review"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Your campaign is not public yet. Our team will review it before it can appear on Explore.
          </p>
          {hasWarnings && (
            <ul className="mt-4 space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900">
              {submitWarnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/account"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-800 px-5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-900"
            >
              Go to account
            </Link>
            <Link
              href="/explore"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Browse campaigns
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-light bg-[#F8FAFC] text-slate-900">
      {/* Force light surfaces even under system dark mode */}
      <style jsx global>{`
        .wizard-light,
        .wizard-light * {
          color-scheme: light;
        }
        .wizard-light {
          background-color: #f8fafc !important;
          color: #0f172a !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .wizard-light .wizard-step-panel {
            transition: none !important;
          }
        }
      `}</style>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-700 text-white">
        <div className="absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 py-12 sm:py-16">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5" />
            Reviewed before publishing · 0% platform commission
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Start a campaign</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-indigo-100 sm:text-base">
            Tell your story, set a goal, and share how supporters can contribute. Campaigns go live only
            after review.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">
              Step {step + 1} of {STEPS.length}: {STEPS[step]}
            </span>
            <span className="text-slate-500">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-700 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-4 -mx-1 flex gap-1 overflow-x-auto pb-1">
            {STEPS.map((label, i) => (
              <div
                key={label}
                className={cn(
                  "flex min-w-[7.5rem] flex-1 flex-col items-center gap-1 rounded-lg px-1 py-1 text-center",
                  i === step && "bg-indigo-50"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                    i < step && "bg-indigo-700 text-white",
                    i === step && "bg-indigo-800 text-white ring-4 ring-indigo-100",
                    i > step && "bg-slate-200 text-slate-500"
                  )}
                >
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-medium leading-tight sm:text-xs",
                    i === step ? "text-indigo-900" : "text-slate-500"
                  )}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="wizard-step-panel rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          {fieldError && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {fieldError}
            </p>
          )}
          {submitError && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {submitError}
            </p>
          )}

          {/* Step 1 Eligibility */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Before you begin</h2>
              <p className="text-sm text-slate-600">
                Please confirm you understand how FundUs works for organizers and donors.
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                {[
                  "FundUs does not process payments or hold donation funds.",
                  "You provide external payment links or instructions for donors.",
                  "Only verified donation proofs count toward the raised total.",
                  "Campaigns require admin approval before public listing.",
                  "Private residential addresses are not displayed publicly.",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3"
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Step 2 Basics */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Campaign basics</h2>
              <Field label="Campaign title" required>
                <input
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => update("title", e.target.value)}
                  maxLength={200}
                  placeholder="Clear, specific title"
                />
              </Field>
              <Field label="Category" required>
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <CountrySelect label="Campaign country" value={country} onChange={setCountry} required />
              <Field label="Short description" required>
                <textarea
                  className={cn(inputClass, "min-h-[96px] py-3")}
                  value={form.shortDescription}
                  onChange={(e) => update("shortDescription", e.target.value)}
                  maxLength={500}
                  placeholder="One or two sentences supporters will see first"
                />
              </Field>
            </div>
          )}

          {/* Step 3 Story & media */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Story & media</h2>
              <Field label="Campaign story" required>
                <textarea
                  className={cn(inputClass, "min-h-[180px] py-3")}
                  value={form.story}
                  onChange={(e) => update("story", e.target.value)}
                  placeholder="Share the full story, how funds will be used, and why this matters."
                />
              </Field>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-800">Photos or videos</p>
                <p className="mb-3 text-xs text-slate-500">
                  Up to 8 files. Images and common video types. Large files may take longer to upload.
                </p>
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    onMediaChange(e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => mediaInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 px-4 py-8 text-sm text-indigo-900 hover:bg-indigo-50"
                >
                  <ImagePlus className="h-6 w-6" />
                  Add media
                </button>
                {mediaPreviews.length > 0 && (
                  <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {mediaPreviews.map((m, i) => (
                      <li key={`${m.name}-${i}`} className="relative overflow-hidden rounded-xl border border-slate-200">
                        {m.type.startsWith("video/") ? (
                          <video src={m.url} className="aspect-video w-full object-cover" muted />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={m.url} alt="" className="aspect-video w-full object-cover" />
                        )}
                        <button
                          type="button"
                          className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-slate-700 shadow"
                          onClick={() => removeMedia(i)}
                          aria-label={`Remove ${m.name}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <p className="truncate px-2 py-1 text-[10px] text-slate-500">{m.name}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Step 4 Goal */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Fundraising goal</h2>
              <CurrencySelect
                label="Currency"
                value={form.currency}
                onChange={(code) => update("currency", code)}
                required
              />
              <Field label="Goal amount" required>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-800">
                    {currencyMeta?.symbol ?? form.currency}
                  </span>
                  <input
                    className={cn(inputClass, "pl-12")}
                    inputMode="decimal"
                    value={form.goal}
                    onChange={(e) => update("goal", e.target.value)}
                    placeholder="0"
                  />
                </div>
              </Field>
              <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Goal is stored in <strong>{form.currency}</strong>
                {currencyMeta ? ` (${currencyMeta.name})` : ""}. FundUs does not convert currencies
                automatically.
              </p>
            </div>
          )}

          {/* Step 5 Payment */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Payment details</h2>
              <p className="text-sm text-slate-600">
                Donors will use these instructions outside FundUs. Share accurate details only.
              </p>
              <Field label="Payment provider" required>
                <input
                  className={inputClass}
                  value={form.providerName}
                  onChange={(e) => update("providerName", e.target.value)}
                  placeholder="e.g. Bank, UPI, PayPal link provider"
                />
              </Field>
              <Field label="Payment method" required>
                <input
                  className={inputClass}
                  value={form.method}
                  onChange={(e) => update("method", e.target.value)}
                  placeholder="e.g. Bank transfer, UPI, Link"
                />
              </Field>
              <Field label="Recipient / account display name" required>
                <input
                  className={inputClass}
                  value={form.recipientDisplayName}
                  onChange={(e) => update("recipientDisplayName", e.target.value)}
                />
              </Field>
              <Field label="Payment link (optional)">
                <input
                  className={inputClass}
                  value={form.paymentLink}
                  onChange={(e) => update("paymentLink", e.target.value)}
                  placeholder="https://"
                />
              </Field>
              <Field label="Payment instructions (optional)">
                <textarea
                  className={cn(inputClass, "min-h-[100px] py-3")}
                  value={form.instructions}
                  onChange={(e) => update("instructions", e.target.value)}
                  placeholder="Any extra steps donors should follow"
                />
              </Field>
              <div>
                <p className="mb-2 text-sm font-medium">QR code image (optional)</p>
                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setQrFile(f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => qrInputRef.current?.click()}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {qrFile ? qrFile.name : "Upload QR image"}
                </button>
                {qrFile && (
                  <button
                    type="button"
                    className="ml-2 text-sm text-red-600"
                    onClick={() => setQrFile(null)}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-slate-700">
                <p className="font-semibold text-indigo-900">Donor preview</p>
                <p className="mt-1">
                  {form.providerName || "Provider"} · {form.method || "Method"}
                </p>
                <p>{form.recipientDisplayName || "Recipient name"}</p>
                {form.paymentLink && <p className="truncate text-indigo-800">{form.paymentLink}</p>}
              </div>
            </div>
          )}

          {/* Step 6 Beneficiary */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Beneficiary</h2>
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Do not enter private residential street addresses. Public location should be a city,
                region, or general area only.
              </div>
              <Field label="Beneficiary name" required>
                <input
                  className={inputClass}
                  value={form.beneficiaryName}
                  onChange={(e) => update("beneficiaryName", e.target.value)}
                />
              </Field>
              <Field label="Organizer name" required>
                <input
                  className={inputClass}
                  value={form.organizerName}
                  onChange={(e) => update("organizerName", e.target.value)}
                />
              </Field>
              <Field label="Public location label">
                <input
                  className={inputClass}
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="City or region"
                />
              </Field>
            </div>
          )}

          {/* Step 7 Review */}
          {step === 6 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">Review & submit</h2>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm">
                <dl className="space-y-3">
                  <ReviewRow label="Title" value={form.title} />
                  <ReviewRow
                    label="Category"
                    value={CATEGORIES.find((c) => c.id === form.category)?.label ?? form.category}
                  />
                  <ReviewRow label="Country" value={countryMeta ? `${countryMeta.name} (${country})` : country} />
                  <ReviewRow
                    label="Goal"
                    value={`${currencyMeta?.symbol ?? ""} ${form.goal} ${form.currency}`.trim()}
                  />
                  <ReviewRow
                    label="Payment"
                    value={`${form.providerName} · ${form.method} · ${form.recipientDisplayName}`}
                  />
                  <ReviewRow label="Beneficiary" value={form.beneficiaryName} />
                  <ReviewRow label="Public location" value={form.location || "—"} />
                  <ReviewRow label="Media files" value={String(mediaFiles.length)} />
                </dl>
              </div>
              <p className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-950">
                Submitting sends your campaign for <strong>admin review</strong>. It will not be
                published until approved.
              </p>
            </div>
          )}

          {/* Nav */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={back}
              disabled={step === 0 || submitting}
              className="inline-flex h-12 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="inline-flex h-12 items-center justify-center gap-1 rounded-xl bg-indigo-800 px-6 text-sm font-semibold text-white shadow-sm hover:bg-indigo-900"
              >
                Continue
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-800 px-6 text-sm font-semibold text-white shadow-sm hover:bg-indigo-900 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Submitting…
                  </>
                ) : (
                  "Submit for review"
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-600/20";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </span>
      {children}
    </label>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900 sm:text-right">{value || "—"}</dd>
    </div>
  );
}
