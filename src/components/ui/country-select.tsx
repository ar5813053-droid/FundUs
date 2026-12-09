"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { COUNTRIES, countryFlagEmoji, getCountry } from "@/data/countries";
import { cn } from "@/lib/utils";

export function CountrySelect({
  label = "Country",
  value,
  onChange,
  required,
  error,
  id: idProp,
}: {
  label?: string;
  value: string;
  onChange: (code: string) => void;
  required?: boolean;
  error?: string;
  id?: string;
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-listbox`;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = getCountry(value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]);

  function choose(code: string) {
    onChange(code);
    setOpen(false);
    setQuery("");
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) choose(item.code);
    }
  }

  return (
    <div className="relative w-full space-y-1.5" ref={rootRef}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      <button
        type="button"
        id={id}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded-xl border bg-white px-3.5 text-left text-sm shadow-sm transition",
          error ? "border-red-400" : "border-slate-200 hover:border-indigo-300",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/40"
        )}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
      >
        <span className={cn("flex items-center gap-2", selected ? "text-slate-900" : "text-slate-400")}>
          {selected ? (
            <>
              <span aria-hidden className="text-base leading-none">
                {countryFlagEmoji(selected.code)}
              </span>
              <span>{selected.name}</span>
            </>
          ) : (
            "Select country"
          )}
        </span>
        <span className="flex items-center gap-2 text-xs text-slate-500">
          {selected?.code}
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {open && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              ref={searchRef}
              className="h-9 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              placeholder="Search by name or code…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Search countries"
            />
          </div>
          <ul id={listId} className="max-h-56 overflow-auto py-1" role="listbox">
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-sm text-slate-500">No countries match.</li>
            )}
            {filtered.map((c, idx) => (
              <li key={c.code} role="option" aria-selected={value === c.code}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3 py-2.5 text-sm hover:bg-indigo-50",
                    idx === activeIndex && "bg-indigo-50",
                    value === c.code && "bg-indigo-50 text-indigo-900"
                  )}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => choose(c.code)}
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden>{countryFlagEmoji(c.code)}</span>
                    <span>{c.name}</span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    {c.code}
                    {value === c.code && <Check className="h-3.5 w-3.5 text-indigo-700" />}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
