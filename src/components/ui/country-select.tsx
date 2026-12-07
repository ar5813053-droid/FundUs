"use client";

import { useMemo, useState } from "react";
import { COUNTRIES } from "@/data/countries";
import { cn } from "@/lib/utils";

export function CountrySelect({
  label = "Country",
  value,
  onChange,
  required,
  error,
  id = "country",
}: {
  label?: string;
  value: string;
  onChange: (code: string) => void;
  required?: boolean;
  error?: string;
  id?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const selected = COUNTRIES.find((c) => c.code === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="relative w-full space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-0.5 text-error">*</span>}
      </label>
      <button
        type="button"
        id={id}
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-lg border bg-surface px-3.5 text-left text-sm",
          error ? "border-error" : "border-border hover:border-muted"
        )}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className={selected ? "text-foreground" : "text-muted-foreground"}>
          {selected ? selected.name : "Select country"}
        </span>
        <span className="text-xs text-muted-foreground">{selected?.code}</span>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-xl border border-border bg-surface p-2 shadow-lg animate-slide-down">
          <input
            className="mb-2 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
            placeholder="Search countries…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <ul className="max-h-48 overflow-auto" role="listbox">
            {filtered.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-background",
                    value === c.code && "bg-primary-light text-primary"
                  )}
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <span>{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.currency}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">No matches</li>
            )}
          </ul>
        </div>
      )}
      {error && (
        <p className="text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
