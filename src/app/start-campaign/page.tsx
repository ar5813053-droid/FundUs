import type { Metadata } from "next";
import { CampaignWizard } from "./wizard";

export const metadata: Metadata = {
  title: "Start a campaign",
  description: "Submit a campaign for manual review on FundUs.",
};

export default function StartCampaignPage() {
  return <CampaignWizard />;
}
