"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { AppRole } from "@/lib/session-user";

/** Renders the correct pre-order CTA state without calling Date.now during render. */
export function PreOrderCta({
  batchId,
  status,
  availableKg,
  harvestDate,
  role,
}: {
  batchId: string;
  status: string;
  availableKg: number;
  harvestDate: string;
  role: AppRole | null;
}) {
  const [harvestPassed, setHarvestPassed] = useState(false);
  const preorderPath = `/batches/${batchId}/preorder`;
  const loginPath = `/login?redirect=${encodeURIComponent(preorderPath)}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setHarvestPassed(new Date(harvestDate).getTime() <= Date.now());
    });
    return () => cancelAnimationFrame(frame);
  }, [harvestDate]);

  const reason = availableKg <= 0
    ? "This harvest is sold out."
    : status !== "open"
      ? "This harvest is not open for orders."
      : harvestPassed
        ? "The harvest date has passed."
        : null;

  if (reason) {
    return (
      <div className="space-y-2">
        <Button type="button" size="lg" className="w-full" disabled>Pre-order unavailable</Button>
        <p className="text-center text-xs text-muted-foreground">{reason}</p>
      </div>
    );
  }

  if (role && role !== "user") {
    return (
      <div className="space-y-2">
        <Button type="button" size="lg" className="w-full" disabled>Only buyers can place orders</Button>
        <p className="text-center text-xs text-muted-foreground">Switch to a buyer account to pre-order this harvest.</p>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="space-y-2">
        <Button asChild size="lg" className="w-full">
          <Link href={loginPath}>Sign in to pre-order</Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">You&apos;ll return to the pre-order form after signing in.</p>
      </div>
    );
  }

  return (
    <Button asChild size="lg" className="w-full">
      <Link href={preorderPath}>Pre-order Now</Link>
    </Button>
  );
}
