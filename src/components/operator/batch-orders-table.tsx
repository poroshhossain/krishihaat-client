"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBadge as PaymentBadge } from "@/components/shared/status-badge";
import { getBackendToken } from "@/lib/auth-utils";
import { formatBDT, formatDate } from "@/lib/format";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Order } from "@/types/api";

export function BatchOrdersTable({ batchId }: { batchId: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getBackendToken();
        const response = await apiRequest<Order[] | { orders: Order[] }>(`/batches/${batchId}/orders`, { token: token ?? undefined });
        if (active) setOrders(Array.isArray(response) ? response : response.orders);
      } catch (error) {
        toast.error(error instanceof ApiRequestError ? error.message : "Could not load batch orders");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [batchId]);

  const columns: DataTableColumn<Order>[] = [
    { key: "buyer", header: "Buyer", cell: (order) => <div><p className="font-medium">{order.buyerName}</p><p className="text-xs text-muted-foreground">{order.buyerEmail}</p></div> },
    { key: "quantity", header: "Quantity", cell: (order) => <span className="tabular-nums">{order.quantityKg} kg</span> },
    { key: "amount", header: "Amount", cell: (order) => <span className="tabular-nums">{formatBDT(order.totalAmount)}</span> },
    { key: "status", header: "Status", cell: (order) => <div className="flex flex-wrap gap-2"><StatusBadge status={order.status} /><PaymentBadge status={order.paymentStatus} /></div> },
    { key: "date", header: "Placed", cell: (order) => <span className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</span> },
  ];

  if (loading) return <p className="text-sm text-muted-foreground">Loading orders…</p>;
  if (orders.length === 0) return <EmptyState title="No orders yet" description="Buyers have not pre-ordered this batch." />;
  return <DataTable caption="Batch orders" columns={columns} data={orders} getRowKey={(order) => order._id} />;
}
