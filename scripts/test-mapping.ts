import {
  mapCampaignRow,
  selectActivePaymentMethod,
  type CampaignRow,
} from "../src/lib/data/campaigns";
import {
  CANONICAL_PRODUCTION_ORIGIN,
  resolveAppOrigin,
  buildAuthCallbackUrl,
} from "../src/lib/app-url";

type Pay = {
  provider: string;
  method_label: string;
  recipient_name: string;
  payment_link?: string | null;
  payment_instructions?: string | null;
  qr_storage_path?: string | null;
  is_active?: boolean;
};

function baseRow(methods: CampaignRow["campaign_payment_methods"]): CampaignRow {
  return {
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
    campaign_media: [],
    campaign_payment_methods: methods,
  };
}

const active: Pay = {
  provider: "UPI",
  method_label: "UPI",
  recipient_name: "Alex",
  is_active: true,
};
const active2: Pay = {
  provider: "PayPal",
  method_label: "Link",
  recipient_name: "Alex",
  payment_link: "https://paypal.me/x",
  is_active: true,
};
const inactive: Pay = {
  provider: "OldBank",
  method_label: "Wire",
  recipient_name: "Alex",
  is_active: false,
};

let failed = 0;
function pass(name: string, ok: boolean, detail?: unknown) {
  if (!ok) {
    console.error("FAIL", name, detail);
    failed++;
  } else {
    console.log("PASS", name);
  }
}

const view = mapCampaignRow(
  baseRow({
    provider: "UPI",
    method_label: "UPI transfer",
    recipient_name: "Alex",
    payment_link: "https://example.com/pay",
    payment_instructions: "Pay then upload proof",
    qr_storage_path: "u/c/qr.png",
    is_active: true,
  }),
  { verified_amount: 50, verified_count: 2 }
);
pass("summary → shortDescription", view.shortDescription === "Short");
pass("description → story", view.story === "Long story");
pass("goal_amount → goal", view.goal === 1000);
pass("verified totals", view.raised === 50 && view.verifiedDonationCount === 2);
pass("provider mapping", view.payment?.providerName === "UPI");
pass("no fake identity verified", view.verified === false);

pass("one active payment method", selectActivePaymentMethod([active])?.provider === "UPI");
pass("multiple active → first active", selectActivePaymentMethod([active, active2])?.provider === "UPI");
pass("first inactive, second active", selectActivePaymentMethod([inactive, active2])?.provider === "PayPal");
pass("all methods inactive → null", selectActivePaymentMethod([inactive, { ...inactive, provider: "X" }]) === null);
pass("empty payment methods → null", selectActivePaymentMethod([]) === null);
pass("null payment methods → null", selectActivePaymentMethod(null) === null);
pass("single inactive object → null", selectActivePaymentMethod(inactive) === null);
pass("single active object", selectActivePaymentMethod(active)?.provider === "UPI");
pass(
  "mapCampaignRow all inactive → payment undefined",
  mapCampaignRow(baseRow([inactive, { ...inactive, provider: "Y" }])).payment === undefined
);
pass(
  "mapCampaignRow first inactive second active",
  mapCampaignRow(baseRow([inactive, active2])).payment?.providerName === "PayPal"
);

// App URL via pure resolver (no process.env mutation)
pass(
  "production fallback canonical (no env)",
  resolveAppOrigin({ nodeEnv: "production" }) === CANONICAL_PRODUCTION_ORIGIN
);
pass(
  "production ignores hypothetical VERCEL_URL (not used in resolver)",
  resolveAppOrigin({ nodeEnv: "production", appUrl: null }) === CANONICAL_PRODUCTION_ORIGIN
);
pass(
  "production prefers NEXT_PUBLIC_APP_URL",
  resolveAppOrigin({
    nodeEnv: "production",
    appUrl: "https://fundus-feather-tech.vercel.app/",
  }) === "https://fundus-feather-tech.vercel.app"
);
pass(
  "production rejects localhost APP_URL",
  resolveAppOrigin({ nodeEnv: "production", appUrl: "http://localhost:3000" }) ===
    CANONICAL_PRODUCTION_ORIGIN
);
pass(
  "auth callback production path",
  buildAuthCallbackUrl(CANONICAL_PRODUCTION_ORIGIN, "/account").startsWith(
    "https://fundus-feather-tech.vercel.app/auth/callback"
  )
);
pass(
  "local development origin",
  resolveAppOrigin({ nodeEnv: "development", appUrl: "http://localhost:3000" }) ===
    "http://localhost:3000"
);
pass(
  "dev default localhost",
  resolveAppOrigin({ nodeEnv: "development" }) === "http://localhost:3000"
);
pass(
  "trailing slash stripped",
  resolveAppOrigin({
    nodeEnv: "production",
    appUrl: "https://fundus-feather-tech.vercel.app///",
  }) === "https://fundus-feather-tech.vercel.app"
);
pass(
  "invalid URL falls back in production",
  resolveAppOrigin({ nodeEnv: "production", appUrl: "not a url" }) ===
    CANONICAL_PRODUCTION_ORIGIN
);

if (failed) process.exit(1);
console.log("All mapping and app-url tests passed.");
