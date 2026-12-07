import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "User management" };

export default function AdminUsersPage() {
  return (
    <Section>
      <Container>
        <h1 className="font-display text-3xl font-bold">Users</h1>
        <EmptyState
          title="No user directory yet"
          description="User management will connect to auth and Supabase in a later phase."
        />
      </Container>
    </Section>
  );
}
