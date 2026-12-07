"use client";

import { useMemo, useState } from "react";
import type { DonationStatus, DonationSubmission } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatMoney } from "@/lib/utils";
import { verifyDonationAction } from "@/app/actions/donations";

const statusVariant: Record<DonationStatus, "warning" | "success" | "error"> = {
  pending: "warning",
  verified: "success",
  rejected: "error",
};

export function GlobalDonationReview({ initial }: { initial: DonationSubmission[] }) {
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | DonationStatus>("all");

  const filtered = useMemo(() => {
    return items.filter((d) => {
      if (status !== "all" && d.status !== status) return false;
      if (!q.trim()) return true;
      const s = q.toLowerCase();
      return (
        d.donorName.toLowerCase().includes(s) ||
        d.transactionId.toLowerCase().includes(s) ||
        d.campaignTitle.toLowerCase().includes(s)
      );
    });
  }, [items, q, status]);

  async function setItemStatus(id: string, next: DonationStatus) {
    if (next !== "verified" && next !== "rejected") return;
    const fd = new FormData();
    fd.set("donationId", id);
    fd.set("status", next);
    const res = await verifyDonationAction(fd);
    if (res.error) {
      alert(res.error);
      return;
    }
    setItems((list) => list.map((d) => (d.id === id ? { ...d, status: next } : d)));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Search donor, TX ID, campaign…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="sm:max-w-xs"
        />
        <select
          className="h-11 rounded-lg border border-border bg-surface px-3 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {filtered.map((d) => (
        <Card key={d.id}>
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                {d.donorName}{" "}
                <Badge variant={statusVariant[d.status]} className="ml-2">
                  {d.status}
                </Badge>
              </p>
              <p className="text-sm text-muted-foreground">
                {formatMoney(d.amount, d.currency)} · {d.transactionId}
              </p>
              <p className="text-xs text-muted-foreground">{d.campaignTitle}</p>
            </div>
            {d.status === "pending" && (
              <div className="flex gap-2">
                <Button size="sm" variant="success" type="button" onClick={() => setItemStatus(d.id, "verified")}>
                  Verify
                </Button>
                <Button size="sm" variant="outline" type="button" onClick={() => setItemStatus(d.id, "rejected")}>
                  Reject
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
      {filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">No submissions match your filters.</p>
      )}
    </div>
  );
}
