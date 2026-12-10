import type { DbCampaignStatus, DbDonationStatus } from "@/types/database";

/** UI / legacy labels ↔ database enums */
export function toDbCampaignStatus(ui: string): DbCampaignStatus {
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
    case "suspended":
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

/** User-facing label for creator dashboard */
export function campaignStatusLabel(status: DbCampaignStatus | string): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "pending_review":
      return "Pending review";
    case "published":
      return "Published";
    case "rejected":
      return "Rejected";
    case "paused":
      return "Suspended";
    case "completed":
      return "Completed";
    default:
      return String(status);
  }
}

export function campaignStatusBadgeVariant(
  status: DbCampaignStatus | string
): "default" | "success" | "warning" | "error" | "info" {
  switch (status) {
    case "pending_review":
      return "warning";
    case "published":
      return "success";
    case "rejected":
    case "paused":
      return "error";
    case "completed":
      return "info";
    case "draft":
    default:
      return "default";
  }
}

/** Whether the creator may edit campaign content */
export function canCreatorEditCampaign(status: DbCampaignStatus | string): boolean {
  return status === "draft" || status === "pending_review" || status === "published" || status === "rejected";
}

/** After save, which status to persist (never auto-publish) */
export function statusAfterCreatorEdit(
  current: DbCampaignStatus,
  resubmitForReview: boolean
): DbCampaignStatus {
  if (current === "paused" || current === "completed") return current;
  if (current === "draft") {
    return resubmitForReview ? "pending_review" : "draft";
  }
  if (current === "rejected") {
    return resubmitForReview ? "pending_review" : "rejected";
  }
  // pending_review stays pending; published stays published (content updates)
  return current;
}

export type UiDonationStatus = DbDonationStatus;
