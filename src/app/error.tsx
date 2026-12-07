"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center">
      <Container className="text-center">
        <p className="text-sm font-semibold text-error">Something went wrong</p>
        <h1 className="mt-2 font-display text-2xl font-bold">We hit an unexpected error</h1>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </Container>
    </div>
  );
}
