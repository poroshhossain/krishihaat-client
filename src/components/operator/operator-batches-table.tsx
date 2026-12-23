"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Batch } from "@/types/api";

const PAGE_SIZE = 9;

type MinePage = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

export function OperatorBatchesTable() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<Batch | null>(null);
  const [cancelling, setCancelling] = useState<Batch | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (requestedPage: number) => {
    try {
      const token = await getBackendToken();
      const data = await apiRequest<MinePage>("/batches/mine", {
        query: { page: requestedPage, limit: PAGE_SIZE },
        token: token ?? undefined,
      });
      if (data.totalPages > 0 && requestedPage > data.totalPages) {
        setPage(data.totalPages);
        return;
      }
      setBatches(data.batches);
      setTotal(data.total);
      setTotalPages(Math.max(1, data.totalPages));
      setPage(data.page);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not load your batches");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => void load(page));
    return () => cancelAnimationFrame(frame);
  }, [load, page]);

  const changeStatus = async (batch: Batch, status: string) => {
    setBusy(true);
    try {
      const token = await getBackendToken();
      await apiRequest(`/batches/${batch._id}/status`, {
        method: "PATCH",
        token: token ?? undefined,
        body: { status },
      });
      toast.success(`Batch marked ${status}`);
      await load(page);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not update batch");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      const token = await getBackendToken();
      await apiRequest(`/batches/${deleting._id}`, { method: "DELETE", token: token ?? undefined });
      toast.success("Batch deleted");
      setDeleting(null);
      await load(page);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not delete batch");
    } finally {
      setBusy(false);
    }
  };

  const columns: DataTableColumn<Batch>[] = [
    {
      key: "title",
      header: "Batch",
      cell: (batch) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{batch.title}</p>
          <p className="truncate text-xs text-muted-foreground">{batch.cropName} · {batch.district}</p>
        </div>
      ),
    },
    { key: "status", header: "Status", cell: (batch) => <StatusBadge status={batch.status} /> },
    {
      key: "stock",
      header: "Stock",
      cell: (batch) => <span className="tabular-nums text-sm">{batch.availableKg}/{batch.totalKg} kg</span>,
    },
    {
      key: "actions",
      header: "Actions",
      cell: (batch) => (
        <div className="flex flex-wrap gap-1.5">
          {batch.status === "open" ? (
            <>
              <Button asChild variant="outline" size="sm"><Link href={`/dashboard/operator/my-batches/${batch._id}/edit`}>Edit</Link></Button>
              <Button size="sm" disabled={busy} onClick={() => void changeStatus(batch, "dispatched")}>Dispatch</Button>
            </>
          ) : null}
          {batch.status === "dispatched" ? (
            <Button size="sm" disabled={busy} onClick={() => void changeStatus(batch, "delivered")}>Deliver</Button>
          ) : null}
          {batch.status === "open" ? (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setCancelling(batch)}>Cancel</Button>
          ) : null}
          <Button asChild variant="ghost" size="sm"><Link href={`/dashboard/operator/my-batches/${batch._id}`}>Orders</Link></Button>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => setDeleting(batch)}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <p className="text-sm text-muted-foreground">Loading your batches…</p>;
  if (batches.length === 0) {
    return (
      <EmptyState
        title="No batches yet"
        description="Publish your first harvest to start taking pre-orders."
      >
        <Button asChild><Link href="/dashboard/operator/add-batch">Add batch</Link></Button>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <DataTable caption="Your batches" columns={columns} data={batches} getRowKey={(batch) => batch._id} />
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>
              Showing {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + batches.length} of {total} batches
            </p>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        title="Delete this batch?"
        description="This cannot be undone. Batches with confirmed orders cannot be deleted."
        confirmLabel="Delete batch"
        destructive
        loading={busy}
        onConfirm={remove}
      />
      <ConfirmDialog
        open={Boolean(cancelling)}
        onOpenChange={(open) => { if (!open) setCancelling(null); }}
        title="Cancel this batch?"
        description="Paid orders on this batch will be marked refund_pending and require a manual refund. Stock will not be restored automatically."
        confirmLabel="Cancel batch"
        destructive
        loading={busy}
        onConfirm={async () => {
          if (!cancelling) return;
          await changeStatus(cancelling, "cancelled");
          setCancelling(null);
        }}
      />
    </div>
  );
}
