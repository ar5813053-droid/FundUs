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
          Official email:{" "}
          <a className="font-medium text-primary hover:underline" href="mailto:fundus@outlook.in">
            fundus@outlook.in
          </a>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          The form below is a UI prototype and does not send email yet.
        </p>
        <div className="mt-8">
          <ContactForm />
        </div>
      </Container>
    </Section>
  );
}
