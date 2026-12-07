export type CampaignStatus = "draft" | "pending" | "approved" | "rejected" | "completed" | "paused";

export type CampaignCategory =
  | "medical"
  | "education"
  | "disaster"
  | "animal"
  | "community"
  | "memorial"
  | "other";

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  story: string;
  category: CampaignCategory;
  goal: number;
  raised: number;
  currency: "INR";
  imageUrl: string;
  beneficiaryName: string;
  organizerName: string;
  location: string;
  status: CampaignStatus;
  verified: boolean;
  createdAt: string;
  endDate?: string;
  updates?: CampaignUpdate[];
  donationLink?: string; // external MVP link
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
  role: "user" | "admin";
  avatarUrl?: string;
}
