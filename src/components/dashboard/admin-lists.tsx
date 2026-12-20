"use client";

import Image from "next/image";
import { useState } from "react";

import {
  DashboardEmpty,
  DashboardError,
  TableSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PHOTO } from "@/constants/app";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT, formatDate } from "@/lib/format";
import { dashboardApi, type AdminBatchRow } from "@/services/dashboard";

const batchFilters = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function AdminBatchesPanel() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getAdminBatches({ page, limit: 9, status: status || undefined }),
    [status, page],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {batchFilters.map((filter) => (
          <Button key={filter.value} type="button" size="sm" variant={status === filter.value ? "default" : "outline"} onClick={() => { setStatus(filter.value); setPage(1); }}>
            {filter.label}
          </Button>
        ))}
      </div>

      {loading ? <TableSkeleton /> : error ? <DashboardError message={error} onRetry={refresh} /> : !data?.rows.length ? (
        <DashboardEmpty title="No batches found" description="Try a different status filter." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card card-shadow md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Batch</th><th className="p-3 text-left">Operator</th>
                  <th className="p-3 text-left">Crop</th><th className="p-3 text-left">Harvest</th>
                  <th className="p-3 text-right">Sold / Total</th><th className="p-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((batch: AdminBatchRow) => (
                  <tr key={batch._id} className="border-t">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 overflow-hidden rounded-md bg-secondary">
                          <Image src={batch.image || PHOTO.farmers} alt={batch.title} fill sizes="48px" className="object-cover" />
                        </div>
                        <span className="font-medium">{batch.title}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{batch.operator ?? batch.operatorName}</td>
                    <td className="p-3 text-muted-foreground">{batch.crop ?? batch.cropName}</td>
                    <td className="p-3 text-muted-foreground">{formatDate(batch.harvestDate)}</td>
                    <td className="p-3 text-right tabular-nums">{batch.soldKg ?? batch.totalKg - batch.availableKg} / {batch.totalKg} kg</td>
                    <td className="p-3"><StatusBadge status={batch.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {data.rows.map((batch: AdminBatchRow) => (
              <div key={batch._id} className="flex gap-3 rounded-xl border bg-card p-4 card-shadow">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  <Image src={batch.image || PHOTO.farmers} alt={batch.title} fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate font-medium">{batch.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{batch.operator ?? batch.operatorName} · {batch.crop ?? batch.cropName}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(batch.harvestDate)} · {batch.totalKg - batch.availableKg}/{batch.totalKg} kg</p>
                  <StatusBadge status={batch.status} />
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

type PaymentRow = {
  _id: string;
  tranId: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  amount: number;
  provider?: string;
  status: string;
  createdAt: string;
};

const paymentFilters = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function AdminTransactionsPanel() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getAdminPayments({ page, limit: 9, status: status || undefined }),
    [status, page],
  );
  const stats = useDashboardData(() => dashboardApi.getAdminStats(), []);
  const rows = (data?.rows ?? []) as unknown as PaymentRow[];

  return (
    <div className="space-y-5">
      <Card className="border-success/30 bg-success/5">
        <CardContent className="pt-6">
          <p className="type-caption uppercase tracking-wide text-muted-foreground">Total valid revenue</p>
          <p className="type-h2 text-primary">{formatBDT(stats.data?.totalValidRevenue ?? 0)}</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {paymentFilters.map((filter) => (
          <Button key={filter.value} type="button" size="sm" variant={status === filter.value ? "default" : "outline"} onClick={() => { setStatus(filter.value); setPage(1); }}>
            {filter.label}
          </Button>
        ))}
      </div>

      {loading ? <TableSkeleton /> : error ? <DashboardError message={error} onRetry={refresh} /> : rows.length === 0 ? (
        <DashboardEmpty title="No transactions found" description="Try a different status filter." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card card-shadow md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Transaction ID</th><th className="p-3 text-left">Buyer</th>
                  <th className="p-3 text-left">Operator</th><th className="p-3 text-left">Crop</th>
                  <th className="p-3 text-right">Amount</th><th className="p-3 text-left">Method</th>
                  <th className="p-3 text-left">Status</th><th className="p-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((payment) => (
                  <tr key={payment._id} className="border-t">
                    <td className="p-3 font-mono text-xs">{payment.tranId}</td>
                    <td className="p-3 text-muted-foreground">{payment.buyerEmail}</td>
                    <td className="p-3 text-muted-foreground">{payment.operatorEmail}</td>
                    <td className="p-3 text-muted-foreground">{payment.cropName}</td>
                    <td className="p-3 text-right font-medium tabular-nums">{formatBDT(payment.amount)}</td>
                    <td className="p-3 text-muted-foreground">{payment.provider ?? "Stripe"}</td>
                    <td className="p-3"><StatusBadge status={payment.status} /></td>
                    <td className="p-3 text-muted-foreground">{formatDate(payment.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {rows.map((payment) => (
              <div key={payment._id} className="space-y-2 rounded-xl border bg-card p-4 card-shadow">
                <p className="break-all font-mono text-xs">{payment.tranId}</p>
                <div className="flex justify-between"><span className="text-sm text-muted-foreground">{payment.cropName}</span><span className="font-semibold tabular-nums">{formatBDT(payment.amount)}</span></div>
                <p className="text-xs text-muted-foreground">{payment.buyerEmail} → {payment.operatorEmail}</p>
                <div className="flex justify-between"><StatusBadge status={payment.status} /><span className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</span></div>
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
