"use client";

import { CircleDollarSign, Package, Plus, Sprout, Weight } from "lucide-react";
import Link from "next/link";

import {
  DashboardError,
  StatGridSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { VerificationPendingBanner } from "@/components/operator/verification-banner";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { useAuthorization } from "@/hooks/use-authorization";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT } from "@/lib/format";
import { dashboardApi } from "@/services/dashboard";

export function OperatorDashboardContent() {
  const { user, isVerifiedOperator } = useAuthorization();
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getOperatorStats(),
    [],
  );

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Grower workspace"
        title="Grower dashboard"
        description="Manage your batches and orders. Verified grower groups can publish new harvests."
      />

      {isVerifiedOperator ? (
        <Card className="border-success/30 bg-success/5">
          <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                <Sprout className="size-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="font-medium">Your grower account is verified</p>
                <p className="text-sm text-muted-foreground">
                  You can publish harvests and manage the orders on your batches.
                </p>
              </div>
            </div>
            <Button asChild className="shrink-0 self-start">
              <Link href="/dashboard/operator/add-batch">
                <Plus aria-hidden="true" />
                Add batch
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <VerificationPendingBanner addBatchHref="/dashboard/operator/add-batch" />
      )}

      {user?.farmName ? (
        <p className="text-sm text-muted-foreground">
          Growing as <span className="font-medium text-foreground">{user.farmName}</span>
        </p>
      ) : null}

      {loading ? (
        <StatGridSkeleton />
      ) : error || !data ? (
        <DashboardError message={error ?? "Could not load statistics"} onRetry={refresh} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Batches" value={data.totalBatches} icon={Package} />
          <StatCard label="Open Batches" value={data.openBatches} icon={Sprout} tone="success" />
          <StatCard label="Total Kg Sold" value={`${data.totalKgSold} kg`} icon={Weight} />
          <StatCard label="Total Revenue (BDT)" value={formatBDT(data.totalRevenue)} icon={CircleDollarSign} tone="accent" />
        </div>
      )}
    </section>
  );
}
