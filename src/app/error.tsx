"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Friendly route error boundary — never renders raw error details or stack traces. */
export default function RouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // In production this would be sent to an error-reporting service.
    // Never surface the message or stack to the user.
    void error.digest;
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-lg text-center">
        <CardContent className="space-y-5 pt-8">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-warning/12 text-warning">
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 9v4m0 4h.01" strokeLinecap="round" />
              <path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          </span>
          <div className="space-y-2">
            <h1 className="type-h2">Something went wrong</h1>
            <p className="type-body text-muted-foreground">
              We couldn&apos;t load this page. Please try again — if it keeps happening, come back later.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={retry}>Try again</Button>
            <Button asChild variant="outline">
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
