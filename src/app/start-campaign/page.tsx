import type { Metadata } from "next";
import { CampaignWizard } from "./wizard";

export const metadata: Metadata = {
  title: "Start a campaign",
  description: "Create a FundUs campaign for review. 0% platform commission.",
};

export default function StartCampaignPage() {
  return <CampaignWizard />;
}
