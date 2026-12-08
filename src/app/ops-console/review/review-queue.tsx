"use client";

import { useState } from "react";
import type { Campaign } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/utils";

export function ReviewQueue({ campaigns }: { campaigns: Campaign[] }) {
  const [items, setItems] = useState(campaigns);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  function approve(id: string) {
    setItems((list) => list.filter((c) => c.id !== id));
    setToast("Status updated in this list only. Server-side campaign approval is not available here yet.");
  }

  function reject(id: string) {
    if (!reason.trim()) return;
    setItems((list) => list.filter((c) => c.id !== id));
    setRejectId(null);
    setReason("");
    setToast("Status updated in this list only. Server-side campaign rejection is not available here yet.");
  }

  if (items.length === 0) {
    return (
      <>
        {toast && (
          <p className="mb-4 rounded-lg bg-success-light px-4 py-3 text-sm text-success">{toast}</p>
        )}
        <EmptyState title="Queue empty" description="No campaigns are waiting for review in this list." />
      </>
    );
  }

  return (
    <div className="space-y-4">
      {toast && (
        <p className="rounded-lg bg-info-light px-4 py-3 text-sm text-info">{toast}</p>
      )}
      {items.map((c) => (
        <Card key={c.id}>
          <CardContent className="space-y-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{c.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.shortDescription}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>{c.organizerName}</span>
                  <span>·</span>
                  <span>{c.location}</span>
                  <span>·</span>
                  <span>Goal {formatMoney(c.goal, c.currency || "USD")}</span>
                </div>
              </div>
              <Badge variant="warning">{c.status}</Badge>
            </div>
            {rejectId === c.id ? (
              <div className="space-y-3">
                <Textarea
                  label="Rejection reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  placeholder="Explain what needs to change"
                />
                <div className="flex gap-2">
                  <Button variant="danger" type="button" onClick={() => reject(c.id)}>
                    Confirm reject
                  </Button>
                  <Button variant="ghost" type="button" onClick={() => setRejectId(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="success" onClick={() => approve(c.id)}>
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
