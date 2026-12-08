"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { unsaveCampaign } from "@/app/actions/saved";

export function UnsaveButton({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    if (loading) return;
    setLoading(true);
    setError(null);
    const r = await unsaveCampaign(campaignId);
    setLoading(false);
    if (r.error) {
      setError(r.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" variant="outline" size="sm" loading={loading} onClick={onClick}>
        Remove
      </Button>
      {error && <span className="text-xs text-error">{error}</span>}
    </div>
  );
}
