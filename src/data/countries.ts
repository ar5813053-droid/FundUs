export interface CountryOption {
  code: string;
  name: string;
  currency: string;
  symbol: string;
}

/** Broad list for registration and campaign location — not exhaustive of all ISO codes */
export const COUNTRIES: CountryOption[] = [
  { code: "IN", name: "India", currency: "INR", symbol: "₹" },
  { code: "US", name: "United States", currency: "USD", symbol: "$" },
  { code: "GB", name: "United Kingdom", currency: "GBP", symbol: "£" },
  { code: "DE", name: "Germany", currency: "EUR", symbol: "€" },
  { code: "FR", name: "France", currency: "EUR", symbol: "€" },
  { code: "NL", name: "Netherlands", currency: "EUR", symbol: "€" },
  { code: "IE", name: "Ireland", currency: "EUR", symbol: "€" },
  { code: "CA", name: "Canada", currency: "CAD", symbol: "$" },
  { code: "AU", name: "Australia", currency: "AUD", symbol: "$" },
  { code: "JP", name: "Japan", currency: "JPY", symbol: "¥" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", symbol: "د.إ" },
  { code: "SG", name: "Singapore", currency: "SGD", symbol: "$" },
  { code: "NZ", name: "New Zealand", currency: "NZD", symbol: "$" },
  { code: "CH", name: "Switzerland", currency: "CHF", symbol: "CHF" },
  { code: "SE", name: "Sweden", currency: "SEK", symbol: "kr" },
  { code: "NO", name: "Norway", currency: "NOK", symbol: "kr" },
  { code: "BR", name: "Brazil", currency: "BRL", symbol: "R$" },
  { code: "MX", name: "Mexico", currency: "MXN", symbol: "$" },
  { code: "ZA", name: "South Africa", currency: "ZAR", symbol: "R" },
  { code: "NG", name: "Nigeria", currency: "NGN", symbol: "₦" },
  { code: "KE", name: "Kenya", currency: "KES", symbol: "KSh" },
  { code: "PH", name: "Philippines", currency: "PHP", symbol: "₱" },
  { code: "ID", name: "Indonesia", currency: "IDR", symbol: "Rp" },
  { code: "MY", name: "Malaysia", currency: "MYR", symbol: "RM" },
  { code: "PK", name: "Pakistan", currency: "PKR", symbol: "₨" },
  { code: "BD", name: "Bangladesh", currency: "BDT", symbol: "৳" },
  { code: "LK", name: "Sri Lanka", currency: "LKR", symbol: "Rs" },
  { code: "NP", name: "Nepal", currency: "NPR", symbol: "Rs" },
];

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "CAD", symbol: "$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "$", name: "Australian Dollar" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
] as const;

export function getCountry(code: string) {
  return COUNTRIES.find((c) => c.code === code);
}

export function getCurrencyMeta(code: string) {
  return CURRENCIES.find((c) => c.code === code);
}
