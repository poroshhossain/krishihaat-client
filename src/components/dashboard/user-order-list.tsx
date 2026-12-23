"use client";

import Image from "next/image";
import { useState } from "react";

import { DashboardEmpty, DashboardError, TableSkeleton } from "@/components/dashboard/dashboard-data-states";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { PHOTO } from "@/constants/app";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatBDT, formatDate } from "@/lib/format";
import { dashboardApi } from "@/services/dashboard";

const filters = [
  { value: "", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

export function UserOrderList() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDashboardData(
    () => dashboardApi.getMyOrders({ page, limit: 9, status: status || undefined }),
    [status, page],
  );

  const rows = data?.rows ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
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
        <DashboardEmpty title="No orders here yet" description="Pre-order a harvest to see it listed here." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border bg-card card-shadow md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Harvest</th>
                  <th className="p-3 text-left">Farm</th>
                  <th className="p-3 text-right">Quantity</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-left">Harvest date</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Payment</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order._id} className="border-t">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-secondary">
                          <Image src={order.image || PHOTO.farmers} alt={order.batchTitle} fill sizes="48px" className="object-cover" />
                        </div>
                        <span className="font-medium">{order.batchTitle}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{order.farmName}</td>
                    <td className="p-3 text-right tabular-nums">{order.quantityKg} kg</td>
                    <td className="p-3 text-right font-medium tabular-nums">{formatBDT(order.totalAmount)}</td>
                    <td className="p-3 text-muted-foreground">{formatDate(order.harvestDate)}</td>
                    <td className="p-3"><StatusBadge status={order.status} /></td>
                    <td className="p-3"><StatusBadge status={order.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {rows.map((order) => (
              <div key={order._id} className="rounded-xl border bg-card p-4 card-shadow">
                <div className="flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    <Image src={order.image || PHOTO.farmers} alt={order.batchTitle} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{order.batchTitle}</p>
                    <p className="truncate text-xs text-muted-foreground">{order.farmName}</p>
                    <p className="text-xs text-muted-foreground">Harvest {formatDate(order.harvestDate)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.paymentStatus} />
                </div>
                <div className="mt-3 flex justify-between border-t pt-3 text-sm">
                  <span className="text-muted-foreground">{order.quantityKg} kg</span>
                  <span className="font-semibold tabular-nums">{formatBDT(order.totalAmount)}</span>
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
