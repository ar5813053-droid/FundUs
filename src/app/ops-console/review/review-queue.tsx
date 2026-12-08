"use client";

import { useState } from "react";
import type { PendingCampaignRow } from "@/app/actions/admin-campaigns";
import { approveCampaign, rejectCampaign } from "@/app/actions/admin-campaigns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/utils";
import type { CurrencyCode } from "@/types";
import { useRouter } from "next/navigation";

export function ReviewQueue({
  campaigns: initial,
  loadError,
}: {
  campaigns: PendingCampaignRow[];
  loadError?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function approve(id: string) {
    if (busyId) return;
    setBusyId(id);
    setError(null);
    setToast(null);
    const r = await approveCampaign(id);
    setBusyId(null);
    if (r.error) {
      setError(r.error);
      return;
    }
    setItems((list) => list.filter((c) => c.id !== id));
    setToast("Campaign approved and published.");
    router.refresh();
  }

  async function confirmReject() {
    if (!rejectId || busyId) return;
    setBusyId(rejectId);
    setError(null);
    setToast(null);
    const r = await rejectCampaign(rejectId, reason);
    setBusyId(null);
    if (r.error) {
      setError(r.error);
      return;
    }
    setItems((list) => list.filter((c) => c.id !== rejectId));
    setRejectId(null);
    setReason("");
    setToast("Campaign rejected.");
    router.refresh();
  }

  if (loadError) {
    return (
      <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
        {loadError}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Queue empty"
        description="No campaigns are waiting for review."
      />
    );
  }

  return (
    <div className="space-y-4">
      {toast && (
        <p className="rounded-lg bg-success-light px-3 py-2 text-sm text-success" role="status">
          {toast}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {items.map((c) => (
        <Card key={c.id}>
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-muted-foreground">
                  {c.category} ·{" "}
                  {formatMoney(c.goal_amount, (c.currency as CurrencyCode) || "USD")} goal
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{c.summary}</p>
              </div>
            </div>
            {rejectId === c.id ? (
              <div className="space-y-2">
                <Textarea
                  label="Rejection reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain what needs to change"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    loading={busyId === c.id}
                    onClick={confirmReject}
                  >
                    Confirm reject
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setRejectId(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="success"
                  loading={busyId === c.id}
                  onClick={() => approve(c.id)}
                >
                  Approve
                </Button>
                <Button type="button" variant="outline" onClick={() => setRejectId(c.id)}>
                  Reject
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
