"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CountrySelect } from "@/components/ui/country-select";
import { CurrencySelect } from "@/components/ui/currency-select";
import { CATEGORIES } from "@/data/campaigns";
import type { OwnedCampaignEditModel } from "@/lib/data/campaigns";
import { updateCampaign } from "@/app/actions/update-campaign";
import {
  uploadCampaignMediaFiles,
  uploadCampaignQrFile,
} from "@/lib/campaign-upload";
import {
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  formatBytes,
  validateCampaignMediaFile,
} from "@/lib/storage";
import { cn } from "@/lib/utils";

export function CampaignEditForm({
  campaign,
  userId,
}: {
  campaign: OwnedCampaignEditModel;
  userId: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [country, setCountry] = useState(campaign.country_code ?? "");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: campaign.title,
    category: campaign.category,
    shortDescription: campaign.summary,
    story: campaign.description,
    goal: String(campaign.goal_amount),
    currency: campaign.currency,
    location: campaign.location ?? "",
    beneficiaryName: campaign.beneficiary_name ?? "",
    providerName: campaign.payment?.provider ?? "",
    method: campaign.payment?.method_label ?? "",
    recipientDisplayName: campaign.payment?.recipient_name ?? "",
    paymentLink: campaign.payment?.payment_link ?? "",
    instructions: campaign.payment?.payment_instructions ?? "",
  });

  const showResubmit =
    campaign.status === "draft" || campaign.status === "rejected";

  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (!dirty || saving) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, saving]);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    setSuccess(null);
  }

  function onPickMedia(list: FileList | null) {
    if (!list) return;
    setMediaError(null);
    const accepted: File[] = [];
    const errors: string[] = [];
    for (const file of Array.from(list)) {
      const invalid = validateCampaignMediaFile(file);
      if (invalid) errors.push(`${file.name}: ${invalid}`);
      else accepted.push(file);
    }
    if (errors.length) setMediaError(errors.join(" "));
    setMediaFiles((prev) => [...prev, ...accepted].slice(0, 8));
    setDirty(true);
  }

  async function save(resubmit: boolean) {
    if (saving) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const newMedia: Array<{ path: string; mediaType: "image" | "video"; sortOrder: number }> =
        [];
      let newQrPath: string | undefined;

      if (mediaFiles.length > 0) {
        const { media, warnings } = await uploadCampaignMediaFiles(
          userId,
          campaign.id,
          mediaFiles
        );
        newMedia.push(...media);
        if (warnings.length && media.length === 0) {
          setError(warnings.join(" "));
          setSaving(false);
          return;
        }
      }
      // newQrPath is set only when a file is uploaded in this save request.
      if (qrFile) {
        const qr = await uploadCampaignQrFile(userId, campaign.id, qrFile);
        if (qr.warning && !qr.path) {
          setError(qr.warning);
          setSaving(false);
          return;
        }
        newQrPath = qr.path;
      }

      const fd = new FormData();
      fd.set("campaignId", campaign.id);
      fd.set("title", form.title);
      fd.set("category", form.category);
      fd.set("shortDescription", form.shortDescription);
      fd.set("story", form.story);
      fd.set("goal", form.goal);
      fd.set("currency", form.currency);
      fd.set("country", country);
      fd.set("location", form.location);
      fd.set("beneficiaryName", form.beneficiaryName);
      fd.set("providerName", form.providerName);
      fd.set("method", form.method);
      fd.set("recipientDisplayName", form.recipientDisplayName);
      fd.set("paymentLink", form.paymentLink);
      fd.set("instructions", form.instructions);
      fd.set("resubmitForReview", resubmit ? "true" : "false");
      if (newMedia.length) fd.set("newMediaPaths", JSON.stringify(newMedia));
      if (newQrPath) {
        fd.set("newQrPath", newQrPath);
        fd.set("qrPath", newQrPath); // backward-compatible alias
        fd.set("qrUploadedThisRequest", "true");
      }

      const res = await updateCampaign(fd);
      if (res.error && !res.success) {
        setError(res.error);
        return;
      }
      if (res.error && res.success) {
        // Should not happen; prefer warning field
        setSuccess(res.error);
      }
      setDirty(false);
      setMediaFiles([]);
      setQrFile(null);
      setSuccess(res.warning ? res.warning : "Changes saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void save(false);
      }}
      onChange={() => setDirty(true)}
    >
      {error && (
        <p className="rounded-xl border border-error/30 bg-error-light/50 px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-xl border border-success/30 bg-success-light/50 px-3 py-2 text-sm text-success">
          {success}
        </p>
      )}

      <Card>
        <CardContent className="space-y-4 p-5">
          <Field label="Title" required>
            <input className={inputClass} value={form.title} onChange={(e) => update("title", e.target.value)} maxLength={200} />
          </Field>
          <Field label="Category" required>
            <select className={inputClass} value={form.category} onChange={(e) => update("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </Field>
          <CountrySelect label="Country" value={country} onChange={(c) => { setCountry(c); setDirty(true); }} />
          <Field label="Short description" required>
            <textarea className={cn(inputClass, "min-h-[88px] py-3")} value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} maxLength={500} />
          </Field>
          <Field label="Story" required>
            <textarea className={cn(inputClass, "min-h-[160px] py-3")} value={form.story} onChange={(e) => update("story", e.target.value)} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <CurrencySelect label="Currency" value={form.currency} onChange={(c) => update("currency", c)} />
          <Field label="Goal" required>
            <input className={inputClass} value={form.goal} onChange={(e) => update("goal", e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Beneficiary name">
            <input className={inputClass} value={form.beneficiaryName} onChange={(e) => update("beneficiaryName", e.target.value)} />
          </Field>
          <Field label="Public location">
            <input className={inputClass} value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="City or region" />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="text-sm font-medium">Payment details</p>
          <Field label="Provider" required>
            <input className={inputClass} value={form.providerName} onChange={(e) => update("providerName", e.target.value)} />
          </Field>
          <Field label="Method" required>
            <input className={inputClass} value={form.method} onChange={(e) => update("method", e.target.value)} />
          </Field>
          <Field label="Recipient display name" required>
            <input className={inputClass} value={form.recipientDisplayName} onChange={(e) => update("recipientDisplayName", e.target.value)} />
          </Field>
          <Field label="Payment link">
            <input className={inputClass} value={form.paymentLink} onChange={(e) => update("paymentLink", e.target.value)} placeholder="https://" />
          </Field>
          <Field label="Payment instructions">
            <textarea className={cn(inputClass, "min-h-[88px] py-3")} value={form.instructions} onChange={(e) => update("instructions", e.target.value)} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <p className="text-sm font-medium">Existing media</p>
          {campaign.media.length === 0 ? (
            <p className="text-sm text-muted-foreground">No media attached yet.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {campaign.media.map((m) => (
                <li key={m.id} className="overflow-hidden rounded-xl border border-border">
                  {m.media_type === "video" ? (
                    <video src={m.url} className="aspect-video w-full object-cover" muted />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.url} alt="" className="aspect-video w-full object-cover" />
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">
            Add media: images up to {formatBytes(MAX_IMAGE_BYTES)}, videos up to{" "}
            {formatBytes(MAX_VIDEO_BYTES)} (MP4/WebM).
          </p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            multiple
            onChange={(e) => {
              onPickMedia(e.target.files);
              e.target.value = "";
            }}
          />
          {mediaError && <p className="text-xs text-error">{mediaError}</p>}
          {mediaFiles.length > 0 && (
            <ul className="text-xs text-muted-foreground">
              {mediaFiles.map((f) => (
                <li key={f.name}>
                  {f.name} ({formatBytes(f.size)})
                </li>
              ))}
            </ul>
          )}
          <div>
            <p className="mb-1 text-sm font-medium">QR / payment image (optional)</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                if (f) {
                  const invalid = validateCampaignMediaFile(f);
                  if (invalid) setMediaError(invalid);
                  else {
                    setQrFile(f);
                    setDirty(true);
                  }
                }
                e.target.value = "";
              }}
            />
            {qrFile && <p className="mt-1 text-xs text-muted-foreground">{qrFile.name}</p>}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        {showResubmit && (
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => void save(true)}
          >
            {saving ? "Saving…" : "Save & submit for review"}
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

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
      <span className="text-sm font-medium">
        {label}
        {required && <span className="text-error"> *</span>}
      </span>
      {children}
    </label>
  );
}
