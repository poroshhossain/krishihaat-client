"use client";

import {
  CircleDollarSign,
  Package,
  PackageOpen,
  Weight,
} from "lucide-react";
import { useState } from "react";

import {
  DashboardEmpty,
  DashboardError,
  StatGridSkeleton,
  TableSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { BatchOrdersTable } from "@/components/operator/batch-orders-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT, formatDate } from "@/lib/format";
import { ApiRequestError, apiRequest } from "@/services/api";
import { dashboardApi } from "@/services/dashboard";
import type { Batch } from "@/types/api";

export function BatchDetailPanel({ id }: { id: string }) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);

  const stats = useDashboardData(() => dashboardApi.getBatchSummary(id), [id]);

  useDashboardData(
    async () => {
      try {
        const data = await apiRequest<Batch>(`/batches/${id}`);
        setBatch(data);
        return data;
      } catch (error) {
        setBatchError(error instanceof ApiRequestError ? error.message : "Could not load batch");
        throw error;
      }
    },
    [id],
  );

  if (batchError) return <DashboardError message={batchError} />;
  if (!batch) return <TableSkeleton />;

  const sold = batch.totalKg - batch.availableKg;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="type-caption uppercase tracking-wide text-muted-foreground">{batch.cropName}</p>
              <h2 className="type-h3">{batch.title}</h2>
              <p className="text-sm text-muted-foreground">
                {batch.farmName} · {batch.district} · Harvest {formatDate(batch.harvestDate)}
              </p>
            </div>
            <StatusBadge status={batch.status} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3"><p className="type-caption text-muted-foreground">Sold / Total</p><p className="font-medium tabular-nums">{sold} / {batch.totalKg} kg</p></div>
            <div className="rounded-lg border p-3"><p className="type-caption text-muted-foreground">Price per kg</p><p className="font-medium tabular-nums">{formatBDT(batch.pricePerKg)}</p></div>
            <div className="rounded-lg border p-3"><p className="type-caption text-muted-foreground">Available</p><p className="font-medium tabular-nums">{batch.availableKg} kg</p></div>
          </div>
        </CardContent>
      </Card>

      {stats.loading ? (
        <StatGridSkeleton />
      ) : stats.error || !stats.data ? (
        <DashboardError message={stats.error ?? "Could not load summary"} onRetry={stats.refresh} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total orders" value={stats.data.totalOrders} icon={Package} />
          <StatCard label="Total kg sold" value={`${stats.data.totalKgSold} kg`} icon={Weight} />
          <StatCard label="Kg remaining" value={`${stats.data.kgRemaining} kg`} icon={PackageOpen} tone="accent" />
          <StatCard label="Revenue" value={formatBDT(stats.data.revenue)} icon={CircleDollarSign} tone="success" />
        </div>
      )}

      <div className="space-y-4">
        <h2 className="type-h3">Batch orders</h2>
        {stats.data?.totalOrders === 0 ? (
          <DashboardEmpty title="No orders yet" description="Buyers have not pre-ordered this batch." />
        ) : (
          <BatchOrdersTable batchId={id} />
        )}
      </div>
    </div>
  );
}
