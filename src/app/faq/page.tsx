import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  {
    q: "Does FundUs take a commission?",
    a: "No. FundUs charges 0% platform commission. Payment providers chosen by organizers may charge their own fees.",
  },
  {
    q: "Who can create a campaign?",
    a: "Users from eligible countries can register and submit campaigns. Public listing requires admin approval.",
  },
  {
    q: "How do donations work?",
    a: "You choose an amount on FundUs, follow the organizer’s payment instructions, pay externally, then submit proof. Only verified proofs increase the raised total.",
  },
  {
    q: "Can campaigns use different currencies?",
    a: "Yes. Each campaign has its own currency. Raised amounts are never mixed across currencies without a real exchange-rate service.",
  },
  {
    q: "Does FundUs process payments?",
    a: "No. Organizers supply payment links or instructions. FundUs does not hold or process the money.",
  },
];

export default function FAQPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Frequently asked questions</h1>
        <dl className="mt-10 space-y-6">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-xl border border-border bg-surface p-5">
              <dt className="font-semibold text-foreground">{f.q}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
