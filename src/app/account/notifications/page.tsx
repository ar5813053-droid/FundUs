import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Notification settings" };

export default function NotificationsPage() {
  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">Preferences are local UI only.</p>
        <div className="mt-8 space-y-4">
          {["Campaign updates", "Donation receipts", "Product announcements"].map((label) => (
            <label key={label} className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
              <span className="text-sm font-medium">{label}</span>
              <input type="checkbox" defaultChecked className="h-4 w-4 accent-[rgb(var(--primary))]" />
            </label>
          ))}
          <Button type="button">Save preferences</Button>
        </div>
      </Container>
    </Section>
  );
}
