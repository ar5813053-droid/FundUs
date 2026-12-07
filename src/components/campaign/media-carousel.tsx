"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import type { CampaignMedia } from "@/types";
import { cn } from "@/lib/utils";

export function MediaCarousel({ media, title }: { media: CampaignMedia[]; title: string }) {
  const items = media.length > 0 ? media : [];
  const [index, setIndex] = useState(0);

  const prev = useCallback(() => {
    setIndex((i) => (i === 0 ? items.length - 1 : i - 1));
  }, [items.length]);

  const next = useCallback(() => {
    setIndex((i) => (i === items.length - 1 ? 0 : i + 1));
  }, [items.length]);

  useEffect(() => {
    setIndex(0);
  }, [media]);

  if (items.length === 0) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-primary-light/40 text-muted-foreground">
        <ImageOff className="mb-2 h-10 w-10 opacity-50" />
        <p className="text-sm">No media uploaded yet</p>
      </div>
    );
  }

  const current = items[index];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-primary-light">
      <div className="relative aspect-[16/9]">
        {current.type === "video" ? (
          <video
            key={current.id}
            src={current.url}
            controls
            className="h-full w-full object-cover"
            playsInline
          />
        ) : (
          <Image
            key={current.id}
            src={current.url}
            alt={current.alt || title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 66vw"
          />
        )}
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 shadow-md backdrop-blur sm:flex"
            aria-label="Previous media"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 shadow-md backdrop-blur sm:flex"
            aria-label="Next media"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          {/* Touch-friendly zones on mobile */}
          <button
            type="button"
            className="absolute inset-y-0 left-0 w-1/4 sm:hidden"
            onClick={prev}
            aria-label="Previous"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 w-1/4 sm:hidden"
            onClick={next}
            aria-label="Next"
          />
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {items.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setIndex(i)}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === index ? "w-6 bg-white" : "w-2 bg-white/50"
                )}
                aria-label={`Go to media ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
