import { mapCampaignRow, type CampaignRow } from "../src/lib/data/campaigns";
import { getAppOrigin, getAuthCallbackUrl, getPasswordResetRedirectUrl } from "../src/lib/app-url";

const sample: CampaignRow = {
  id: "11111111-1111-1111-1111-111111111111",
  slug: "test-campaign",
  title: "Test",
  summary: "Short",
  description: "Long story",
  category: "medical",
  goal_amount: 1000,
  currency: "USD",
  country_code: "US",
  location: "NY",
  beneficiary_name: "Alex",
  status: "published",
  created_at: "2026-01-01T00:00:00Z",
  end_at: null,
  campaign_media: [
    { id: "m1", media_type: "image", storage_path: "u/c/1.jpg", sort_order: 0 },
  ],
  campaign_payment_methods: {
    provider: "UPI",
    method_label: "UPI transfer",
    recipient_name: "Alex",
    payment_link: "https://example.com/pay",
    payment_instructions: "Pay then upload proof",
    qr_storage_path: "u/c/qr.png",
    is_active: true,
  },
};

const view = mapCampaignRow(sample, { verified_amount: 50, verified_count: 2 });
const checks: [string, boolean][] = [
  ["summary → shortDescription", view.shortDescription === "Short"],
  ["description → story", view.story === "Long story"],
  ["goal_amount → goal", view.goal === 1000],
  ["verified totals", view.raised === 50 && view.verifiedDonationCount === 2],
  ["provider mapping", view.payment?.providerName === "UPI"],
  ["method_label mapping", view.payment?.method === "UPI transfer"],
  ["recipient_name mapping", view.payment?.recipientDisplayName === "Alex"],
  ["instructions mapping", view.payment?.instructions === "Pay then upload proof"],
  ["no fake identity verified", view.verified === false],
];

let failed = 0;
for (const [name, ok] of checks) {
  if (!ok) {
    console.error("FAIL mapping", name, view);
    failed++;
  } else console.log("PASS mapping", name);
}

// App URL — production must not use localhost
const prevNode = process.env.NODE_ENV;
const prevApp = process.env.NEXT_PUBLIC_APP_URL;
const prevVercel = process.env.VERCEL_URL;

// @ts-expect-error test override
process.env.NODE_ENV = "production";
delete process.env.NEXT_PUBLIC_APP_URL;
delete process.env.VERCEL_URL;
const prodOrigin = getAppOrigin();
if (prodOrigin.includes("localhost")) {
  console.error("FAIL production origin is localhost", prodOrigin);
  failed++;
} else if (prodOrigin !== "https://fundus-feather-tech.vercel.app") {
  console.error("FAIL unexpected production origin", prodOrigin);
  failed++;
} else {
  console.log("PASS production origin fallback");
}

const cb = getAuthCallbackUrl("/account");
if (!cb.startsWith("https://fundus-feather-tech.vercel.app/auth/callback")) {
  console.error("FAIL auth callback", cb);
  failed++;
} else {
  console.log("PASS auth callback production");
}

process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
// @ts-expect-error test override
process.env.NODE_ENV = "production";
const noLocalInProd = getAppOrigin();
if (noLocalInProd.includes("localhost")) {
  console.error("FAIL localhost APP_URL accepted in production", noLocalInProd);
  failed++;
} else {
  console.log("PASS reject localhost APP_URL in production");
}

// @ts-expect-error test override
process.env.NODE_ENV = "development";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
if (getAppOrigin() !== "http://localhost:3000") {
  console.error("FAIL local dev origin", getAppOrigin());
  failed++;
} else {
  console.log("PASS local development origin");
}

// @ts-expect-error test override
process.env.NODE_ENV = prevNode;
if (prevApp === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
else process.env.NEXT_PUBLIC_APP_URL = prevApp;
if (prevVercel === undefined) delete process.env.VERCEL_URL;
else process.env.VERCEL_URL = prevVercel;

if (failed) process.exit(1);
console.log("All mapping and app-url tests passed.");
