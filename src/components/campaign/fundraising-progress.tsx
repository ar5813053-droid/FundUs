"use client";

import { useEffect, useState } from "react";
import type { CurrencyCode } from "@/types";
import { formatMoney, percentRaised } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export function FundraisingProgress({
  raised,
  goal,
  currency,
  donationCount,
  animate = true,
}: {
  raised: number;
  goal: number;
  currency: CurrencyCode;
  donationCount: number;
  animate?: boolean;
}) {
  const targetPct = percentRaised(raised, goal);
  const [displayRaised, setDisplayRaised] = useState(animate ? 0 : raised);
  const [displayPct, setDisplayPct] = useState(animate ? 0 : targetPct);

  useEffect(() => {
    if (!animate) {
      setDisplayRaised(raised);
      setDisplayPct(targetPct);
      return;
    }
    const duration = 800;
    const start = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayRaised(raised * eased);
      setDisplayPct(targetPct * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [raised, targetPct, animate]);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-2xl font-bold text-foreground tabular-nums">
          {formatMoney(displayRaised, currency)}
        </p>
        <p className="text-sm text-muted-foreground">
          raised of {formatMoney(goal, currency)} goal
        </p>
      </div>
      <Progress value={displayPct} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          <strong className="text-foreground tabular-nums">{displayPct.toFixed(1)}%</strong> funded
        </span>
        <span>
          <strong className="text-foreground">{donationCount}</strong> verified donation
          {donationCount === 1 ? "" : "s"}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Only verified donations count toward the raised amount. Pending proofs are not included.
      </p>
    </div>
  );
}
