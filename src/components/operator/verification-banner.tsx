import { ArrowRight, Clock3 } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VERIFICATION_MESSAGE } from "@/constants/app";

/** Shown only to operators whose account is still awaiting admin verification. */
export function VerificationPendingBanner({ addBatchHref }: { addBatchHref?: string }) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-warning/30 bg-warning/10 p-5 sm:p-6"
      aria-labelledby="verification-heading"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning">
            <Clock3 className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="verification-heading" className="text-lg font-semibold text-foreground">
                Verification Pending
              </h2>
              <Badge variant="harvest" className="border-warning/30 bg-warning/15 text-warning">
                Pending review
              </Badge>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-foreground/80">
              {VERIFICATION_MESSAGE}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 self-start">
          {addBatchHref ? (
            <Button asChild variant="outline" size="sm" disabled>
              <span aria-disabled="true">
                Add batch unavailable
              </span>
            </Button>
          ) : null}
          <Button asChild variant="outline" size="sm">
            <Link href="/">
              Explore website
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
