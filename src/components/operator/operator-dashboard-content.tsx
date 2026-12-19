"use client";

import { CircleCheck, Plus } from "lucide-react";
import Link from "next/link";

import { VerificationPendingBanner } from "@/components/operator/verification-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthorization } from "@/hooks/use-authorization";

export function OperatorDashboardContent() {
  const { user, isVerifiedOperator } = useAuthorization();

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Grower dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage your batches and orders. Verified grower groups can publish new harvests.
        </p>
      </div>

      {isVerifiedOperator ? (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                <CircleCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="font-medium">Your grower account is verified</p>
                <p className="text-sm text-muted-foreground">
                  You can publish harvests and manage the orders on your batches.
                </p>
              </div>
            </div>
            <Button asChild className="shrink-0 self-start">
              <Link href="/dashboard/batches/add">
                <Plus aria-hidden="true" />
                Add batch
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <VerificationPendingBanner />
      )}

      {user?.farmName ? (
        <p className="text-sm text-muted-foreground">
          Growing as <span className="font-medium text-foreground">{user.farmName}</span>
        </p>
      ) : null}

      <EmptyState
        title="Your harvest tools are on the way"
        description="Batch management and the order queue will appear here in the next phase."
      />
    </section>
  );
}
