"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { saveNotificationPreferences } from "@/app/actions/notifications";

export function NotificationsForm({
  initial,
}: {
  initial: {
    campaign_updates: boolean;
    donation_receipts: boolean;
    product_announcements: boolean;
  };
}) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const r = await saveNotificationPreferences(new FormData(e.currentTarget));
      if (r.error) setError(r.error);
      else setSuccess("Preferences saved.");
    } catch {
      setError("Could not save preferences. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { name: "campaign_updates", label: "Campaign updates", checked: initial.campaign_updates },
    { name: "donation_receipts", label: "Donation receipts", checked: initial.donation_receipts },
    {
      name: "product_announcements",
      label: "Product announcements",
      checked: initial.product_announcements,
    },
  ] as const;

  return (
    <form className="mt-8 space-y-4" onSubmit={onSubmit}>
      {error && (
        <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg bg-success-light px-3 py-2 text-sm text-success" role="status">
          {success}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        These settings control which email categories you prefer. Delivery depends on platform email
        configuration.
      </p>
      {fields.map((f) => (
        <label
          key={f.name}
          className="flex items-center justify-between rounded-xl border border-border bg-surface p-4"
        >
          <span className="text-sm font-medium">{f.label}</span>
          <input
            type="checkbox"
            name={f.name}
            defaultChecked={f.checked}
            className="h-4 w-4 accent-[rgb(var(--primary))]"
            disabled={loading}
          />
        </label>
      ))}
      <Button type="submit" loading={loading} disabled={loading}>
        {loading ? "Saving…" : "Save preferences"}
      </Button>
    </form>
  );
}
