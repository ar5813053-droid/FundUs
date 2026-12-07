"use client";

import { useState } from "react";
import type { DonationSubmission } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/utils";
import { verifyDonationAction } from "@/app/actions/donations";

export function CreatorDonationReview({ initial }: { initial: DonationSubmission[] }) {
  const [items, setItems] = useState(initial);
  const [note, setNote] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function decide(id: string, status: "verified" | "rejected") {
    setBusy(id);
    setError(null);
    const fd = new FormData();
    fd.set("donationId", id);
    fd.set("status", status);
    if (note[id]) fd.set("note", note[id]);
    const res = await verifyDonationAction(fd);
    setBusy(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    setItems((list) => list.filter((d) => d.id !== id));
  }

  if (items.length === 0) {
    return <EmptyState title="No pending submissions" description="New proofs for your campaigns will appear here." />;
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-error">{error}</p>}
      {items.map((d) => (
        <Card key={d.id}>
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{d.donorName}</p>
                <p className="text-sm text-muted-foreground">{d.donorEmail}</p>
                <p className="mt-1 text-sm">
                  {formatMoney(d.amount, d.currency)} · TX {d.transactionId} · {d.paymentDate}
                </p>
                <p className="text-xs text-muted-foreground">{d.campaignTitle}</p>
              </div>
              <Badge variant="warning">{d.status}</Badge>
            </div>
            <Textarea
              label="Internal note"
              value={note[d.id] ?? ""}
              onChange={(e) => setNote((n) => ({ ...n, [d.id]: e.target.value }))}
              placeholder="Optional verification note"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="success"
                loading={busy === d.id}
                onClick={() => decide(d.id, "verified")}
              >
                Verify
              </Button>
              <Button type="button" variant="outline" onClick={() => decide(d.id, "rejected")}>
                Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
