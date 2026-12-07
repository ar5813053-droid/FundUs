import type { DbCampaignStatus, DbDonationStatus } from "@/types/database";

/** UI / legacy labels ↔ database enums */
export function toDbCampaignStatus(
  ui: string
): DbCampaignStatus {
  switch (ui) {
    case "pending":
    case "pending_review":
      return "pending_review";
    case "approved":
    case "published":
      return "published";
    case "draft":
      return "draft";
    case "rejected":
      return "rejected";
    case "paused":
      return "paused";
    case "completed":
      return "completed";
    default:
      return "draft";
  }
}

export function fromDbCampaignStatus(status: DbCampaignStatus): string {
  switch (status) {
    case "pending_review":
      return "pending";
    case "published":
      return "approved";
    default:
      return status;
  }
}

export function isPublicCampaign(status: DbCampaignStatus): boolean {
  return status === "published";
}

export type UiDonationStatus = DbDonationStatus;
