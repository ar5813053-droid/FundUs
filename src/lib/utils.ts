import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const localeByCurrency: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
  CAD: "en-CA",
  AUD: "en-AU",
  JPY: "ja-JP",
  AED: "en-AE",
};

export function formatMoney(amount: number, currency: CurrencyCode | string): string {
  const locale = localeByCurrency[currency] ?? "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
      minimumFractionDigits: currency === "JPY" ? 0 : amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

/** Compact display for cards — respects currency, no cross-currency mixing */
export function formatCompactMoney(amount: number, currency: CurrencyCode | string): string {
  const symbols: Record<string, string> = {
    INR: "₹",
    USD: "$",
    GBP: "£",
    EUR: "€",
    CAD: "CA$",
    AUD: "A$",
    JPY: "¥",
    AED: "د.إ",
  };
  const sym = symbols[currency] ?? currency + " ";
  if (currency === "JPY") {
    if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `${sym}${(amount / 1_000).toFixed(1)}K`;
    return `${sym}${amount}`;
  }
  if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `${sym}${(amount / 1_000).toFixed(1)}K`;
  return formatMoney(amount, currency);
}

export function percentRaised(raised: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((raised / goal) * 1000) / 10);
}

/** @deprecated Use formatMoney(amount, currency) */
export function formatINR(amount: number): string {
  return formatMoney(amount, "INR");
}
