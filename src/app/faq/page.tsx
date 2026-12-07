import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  {
    q: "Does FundUs take a commission?",
    a: "No. FundUs charges 0% platform commission. Payment providers used via external links may charge their own fees.",
  },
  {
    q: "When does my campaign become public?",
    a: "After you submit, our team reviews the campaign and identity details. Only approved campaigns appear on Explore.",
  },
  {
    q: "Can I accept foreign donations?",
    a: "Not in the initial MVP. Foreign donations are disabled.",
  },
  {
    q: "How do donations work?",
    a: "In the MVP, donors use external payment links provided on the campaign page. FundUs does not process card payments itself yet.",
  },
  {
    q: "Is this site processing real money?",
    a: "This deployment shows demo campaigns and UI. Do not treat sample totals as live fundraising activity.",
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
