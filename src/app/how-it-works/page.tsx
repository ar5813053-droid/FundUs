import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "How FundUs works" };

const steps = [
  { t: "Create", d: "Tell your story, set a goal in INR, and add beneficiary details." },
  { t: "Review", d: "Our team checks the campaign and identity information before publication." },
  { t: "Publish", d: "Only approved campaigns appear on Explore and can be shared publicly." },
  { t: "Receive support", d: "Supporters use external donation links. FundUs takes 0% platform fee." },
];

export default function HowItWorksPage() {
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">How FundUs works</h1>
        <p className="mt-3 text-muted-foreground">
          Clear process. No surprise fees from the platform. Manual approval before public listing.
        </p>
        <ol className="mt-10 space-y-6">
          {steps.map((s, i) => (
            <li key={s.t} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold">{s.t}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <Link href="/start-campaign">
            <Button>Start a campaign</Button>
          </Link>
        </div>
      </Container>
    </Section>
  );
}
