import type { Metadata } from "next";
import { Container, Section } from "@/components/ui/container";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-3xl font-bold">Contact us</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This form is a UI prototype. Submissions are not stored or emailed yet.
        </p>
        <div className="mt-8">
          <ContactForm />
        </div>
      </Container>
    </Section>
  );
}
