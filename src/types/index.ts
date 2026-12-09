export type CampaignStatus = "draft" | "pending" | "approved" | "rejected" | "completed" | "paused";

export type CampaignCategory =
  | "medical"
  | "education"
  | "disaster"
  | "animal"
  | "community"
  | "memorial"
  | "other";

/** ISO 4217 currency code (e.g. USD, INR). Stored as text in the database. */
export type CurrencyCode = string;

export type DonationStatus = "pending" | "verified" | "rejected";

export type MediaType = "image" | "video";

export interface CampaignMedia {
  id: string;
  type: MediaType;
  url: string;
  alt?: string;
}

export interface PaymentSetup {
  providerName: string;
  paymentLink?: string;
  method: string;
  recipientDisplayName: string;
  qrCodeUrl?: string;
  instructions?: string;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  story: string;
  category: CampaignCategory;
  goal: number;
  /** Verified donations only — never include pending */
  raised: number;
  currency: CurrencyCode;
  countryCode: string;
  media: CampaignMedia[];
  imageUrl: string; // primary cover for cards
  beneficiaryName: string;
  organizerName: string;
  /** Public location label e.g. "Mumbai, India" — never full street address */
  location: string;
  status: CampaignStatus;
  verified: boolean;
  createdAt: string;
  endDate?: string;
  updates?: CampaignUpdate[];
  payment?: PaymentSetup;
  verifiedDonationCount: number;
}

export interface CampaignUpdate {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "creator" | "admin";
  countryCode?: string;
  region?: string;
  city?: string;
  streetAddress?: string;
  postalCode?: string;
  avatarUrl?: string;
}

export interface DonationSubmission {
  id: string;
  campaignId: string;
  campaignSlug: string;
  campaignTitle: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  currency: CurrencyCode;
  transactionId: string;
  paymentDate: string;
  message?: string;
  receiptFileName?: string;
  status: DonationStatus;
  submittedAt: string;
  reviewNote?: string;
}
