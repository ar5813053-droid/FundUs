"use client";

import { useState } from "react";
import type { DonationSubmission } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/utils";

export function CreatorDonationReview({ initial }: { initial: DonationSubmission[] }) {
  const [items, setItems] = useState(initial);
  const [note, setNote] = useState<Record<string, string>>({});

  function decide(id: string, status: "verified" | "rejected") {
    setItems((list) => list.filter((d) => d.id !== id));
  }

  if (items.length === 0) {
    return <EmptyState title="No pending submissions" description="Demo queue is empty for this session." />;
  }

  return (
    <div className="space-y-4">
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
                {d.receiptFileName && (
                  <p className="text-xs text-muted-foreground">Receipt: {d.receiptFileName}</p>
                )}
              </div>
              <Badge variant="warning">{d.status}</Badge>
            </div>
            <Textarea
              label="Internal note"
              value={note[d.id] ?? ""}
              onChange={(e) => setNote((n) => ({ ...n, [d.id]: e.target.value }))}
              placeholder="Optional verification note"
            />
            <p className="text-[11px] text-muted-foreground">
              Future AI may suggest OCR matches; human approval remains required. Simulated only.
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="success" onClick={() => decide(d.id, "verified")}>
                Verify (demo)
              </Button>
              <Button type="button" variant="outline" onClick={() => decide(d.id, "rejected")}>
                Reject (demo)
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
