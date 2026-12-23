"use client";

import { useState } from "react";

import {
  DashboardEmpty,
  DashboardError,
  TableSkeleton,
} from "@/components/dashboard/dashboard-data-states";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT, formatDate } from "@/lib/format";
import { dashboardApi } from "@/services/dashboard";

type PaymentRow = {
  _id: string;
  tranId: string;
  amount: number;
  status: string;
  provider?: string;
  cropName?: string;
  batchId?: string;
  orderId?: string;
  createdAt: string;
};

const filters = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function UserPaymentList() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getMyPayments({ page, limit: 9, status: status || undefined }),
    [status, page],
  );
  const rows = (data?.rows ?? []) as unknown as PaymentRow[];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter payments by status">
        {filters.map((filter) => (
          <Button
            key={filter.value}
            type="button"
            size="sm"
            variant={status === filter.value ? "default" : "outline"}
            aria-pressed={status === filter.value}
            onClick={() => { setStatus(filter.value); setPage(1); }}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {loading ? <TableSkeleton /> : error ? <DashboardError message={error} onRetry={refresh} /> : rows.length === 0 ? (
        <DashboardEmpty title="No payments yet" description="Payments for your pre-orders will appear here." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card card-shadow md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Batch / crop</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-left">Transaction ID</th>
                  <th className="p-3 text-left">Method</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((payment) => (
                  <tr key={payment._id} className="border-t">
                    <td className="p-3 font-medium">{payment.cropName ?? "Harvest order"}</td>
                    <td className="p-3 text-right font-medium tabular-nums">{formatBDT(payment.amount)}</td>
                    <td className="p-3 font-mono text-xs">{payment.tranId}</td>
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
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{payment.cropName ?? "Harvest order"}</span>
                  <span className="font-semibold tabular-nums">{formatBDT(payment.amount)}</span>
                </div>
                <p className="break-all font-mono text-xs text-muted-foreground">{payment.tranId}</p>
                <div className="flex justify-between">
                  <StatusBadge status={payment.status} />
                  <span className="text-xs text-muted-foreground">{formatDate(payment.createdAt)}</span>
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
