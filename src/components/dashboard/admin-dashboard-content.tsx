"use client";

import { CircleDollarSign, Package, ShieldAlert, Sprout, UsersRound } from "lucide-react";

import {
  DashboardError,
  StatGridSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { PageHeader } from "@/components/shared/page-header";
import { BarChart, ChartCard } from "@/components/ui/chart";
import { StatCard } from "@/components/ui/stat-card";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT } from "@/lib/format";
import { dashboardApi } from "@/services/dashboard";

export function AdminDashboardContent() {
  const { data, loading, error, refresh } = useDashboardData(() => dashboardApi.getAdminStats(), []);

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Admin workspace"
        title="Overview"
        description="Marketplace health, verification queue and revenue performance."
      />

      {loading ? (
        <StatGridSkeleton count={5} />
      ) : error || !data ? (
        <DashboardError message={error ?? "Could not load statistics"} onRetry={refresh} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total Users" value={data.totalUsers} icon={UsersRound} />
            <StatCard label="Total Operators" value={data.totalOperators} icon={Sprout} />
            <StatCard label="Waiting Verification" value={data.waitingForVerification} icon={ShieldAlert} tone="accent" />
            <StatCard label="Total Batches" value={data.totalBatches} icon={Package} />
            <StatCard label="Total Revenue (BDT)" value={formatBDT(data.totalValidRevenue)} icon={CircleDollarSign} tone="success" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Revenue by month" description="Valid SSLCommerz payments over the last six months">
              <BarChart
                data={data.chart.map((row) => ({ label: row.label.slice(5), value: row.revenue }))}
                label="Revenue by month"
                formatValue={(value) => formatBDT(value)}
              />
            </ChartCard>
            <ChartCard title="Revenue by crop category" description="Aggregated from valid payments and batch categories">
              <BarChart
                data={data.revenueByCategory.map((row) => ({ label: row.label, value: row.revenue }))}
                label="Revenue by crop category"
                formatValue={(value) => formatBDT(value)}
              />
            </ChartCard>
          </div>
        </>
      )}
    </section>
  );
}
