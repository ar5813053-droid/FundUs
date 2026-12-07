"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-success/30 bg-success-light p-6 text-sm text-success">
        Message recorded in this browser session only (demo). No email was sent.
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Input label="Name" name="name" required placeholder="Your name" />
      <Input label="Email" name="email" type="email" required placeholder="you@example.com" />
      <Textarea label="Message" name="message" required placeholder="How can we help?" />
      <Button type="submit">Send message</Button>
    </form>
  );
}
