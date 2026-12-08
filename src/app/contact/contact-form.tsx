"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitContactMessage } from "@/app/actions/contact";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const result = await submitContactMessage(new FormData(e.currentTarget));
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.success) {
        setSent(true);
        e.currentTarget.reset();
      }
    } catch {
      setError("Could not send your message. Please email fundus@outlook.in instead.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-success/30 bg-success-light p-6 text-sm text-success" role="status">
        Thank you. Your message was received. You can also reach us at{" "}
        <a href="mailto:fundus@outlook.in" className="font-medium underline">
          fundus@outlook.in
        </a>
        .
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="rounded-lg bg-error-light px-3 py-2 text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {/* Honeypot */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <Input label="Name" name="name" required placeholder="Your name" disabled={loading} />
      <Input
        label="Email"
        name="email"
        type="email"
        required
        placeholder="you@example.com"
        disabled={loading}
      />
      <Textarea
        label="Message"
        name="message"
        required
        placeholder="How can we help?"
        disabled={loading}
      />
      <Button type="submit" loading={loading} disabled={loading}>
        {loading ? "Sending…" : "Send message"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Prefer email? Write to{" "}
        <a href="mailto:fundus@outlook.in" className="text-primary hover:underline">
          fundus@outlook.in
        </a>
        .
      </p>
    </form>
  );
}
