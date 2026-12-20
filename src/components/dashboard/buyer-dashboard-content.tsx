"use client";

import { CircleDollarSign, Package, ShoppingBag, Weight } from "lucide-react";

import {
  DashboardError,
  StatGridSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { UserOrderList } from "@/components/dashboard/user-order-list";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT } from "@/lib/format";
import { dashboardApi } from "@/services/dashboard";

export function BuyerDashboardContent() {
  const { data, loading, error, refresh } = useDashboardData(() => dashboardApi.getBuyerStats(), []);

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Buyer workspace"
        title="Overview"
        description="Your pre-orders, spending and recent harvest activity."
      />

      {loading ? (
        <StatGridSkeleton />
      ) : error || !data ? (
        <DashboardError message={error ?? "Could not load statistics"} onRetry={refresh} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Orders" value={data.totalOrders} icon={ShoppingBag} />
          <StatCard label="Active Orders" value={data.activeOrders} icon={Package} tone="accent" hint="confirmed + dispatched" />
          <StatCard label="Total Kg Purchased" value={`${data.totalKgPurchased} kg`} icon={Weight} tone="success" />
          <StatCard label="Total Spent (BDT)" value={formatBDT(data.totalSpent)} icon={CircleDollarSign} />
        </div>
      )}

      <div className="space-y-4">
        <h2 className="type-h3">Recent orders</h2>
        <UserOrderList />
      </div>
    </section>
  );
}
