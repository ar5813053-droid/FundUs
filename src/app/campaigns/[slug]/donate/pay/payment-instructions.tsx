"use client";

import Link from "next/link";
import type { Campaign } from "@/types";
import { Container, Section } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import { ExternalLink, AlertCircle } from "lucide-react";

export function PaymentInstructions({ campaign, amount }: { campaign: Campaign; amount: number }) {
  const payment = campaign.payment;
  const proofHref = `/campaigns/${campaign.slug}/donate/proof?amount=${amount}`;

  return (
    <Section>
      <Container className="max-w-lg">
        <h1 className="font-display text-2xl font-bold">Complete your payment</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pay <strong className="text-foreground">{formatMoney(amount, campaign.currency)}</strong>{" "}
          to the campaign organizer using the details below.
        </p>

        <Card className="mt-6">
          <CardContent className="space-y-4 p-6">
            {!payment ? (
              <p className="text-sm text-muted-foreground">
                This demo campaign has no payment instructions configured.
              </p>
            ) : (
              <>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="text-muted-foreground">Provider:</span>{" "}
                    <strong>{payment.providerName}</strong>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Method:</span> {payment.method}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Pay to:</span>{" "}
                    <strong>{payment.recipientDisplayName}</strong>
                  </p>
                </div>
                {payment.instructions && (
                  <p className="rounded-lg bg-background p-3 text-sm text-muted-foreground">
                    {payment.instructions}
                  </p>
                )}
                {payment.qrCodeUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={payment.qrCodeUrl}
                    alt="Payment QR code"
                    className="mx-auto h-40 w-40 rounded-lg border border-border object-contain"
                  />
                )}
                <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning-light p-3 text-xs text-warning">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>
                    External payment links may not pre-fill your amount. Please enter{" "}
                    <strong>{formatMoney(amount, campaign.currency)}</strong> manually in the
                    payment app if needed.
                  </p>
                </div>
                {payment.paymentLink && (
                  <a href={payment.paymentLink} target="_blank" rel="noopener noreferrer" className="block">
                    <Button className="w-full" size="lg">
                      Open payment destination
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardContent className="space-y-3 p-6">
            <h2 className="font-semibold">After you pay</h2>
            <p className="text-sm text-muted-foreground">
              Return here and submit payment proof. Your donation stays <strong>pending</strong> until
              the campaign creator or an authorized reviewer verifies it. Pending amounts do not
              increase the public raised total.
            </p>
            <Link href={proofHref}>
              <Button variant="secondary" className="w-full">
                Submit payment proof
              </Button>
            </Link>
          </CardContent>
        </Card>
      </Container>
    </Section>
  );
}
