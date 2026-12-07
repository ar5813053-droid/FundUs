import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { getApprovedCampaigns } from "@/data/campaigns";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin campaigns" };

export default function AdminCampaignsPage() {
  const campaigns = getApprovedCampaigns();
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Campaigns</h1>
        <div className="mt-8 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Raised</th>
                <th className="px-4 py-3 font-medium">Goal</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/campaigns/${c.slug}`} className="font-medium text-primary hover:underline">
                      {c.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="success">{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3">{formatINR(c.raised)}</td>
                  <td className="px-4 py-3">{formatINR(c.goal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </Section>
  );
}
