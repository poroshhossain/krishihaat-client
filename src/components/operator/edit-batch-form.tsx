"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BatchForm, type BatchFormValues } from "@/components/batches/batch-form";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Batch } from "@/types/api";

export function EditBatchForm({ id }: { id: string }) {
  const router = useRouter();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getBackendToken();
        const data = await apiRequest<Batch>(`/batches/${id}`, { token: token ?? undefined });
        if (active) setBatch(data);
      } catch (error) {
        toast.error(error instanceof ApiRequestError ? error.message : "Could not load this batch");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  const onSubmit = async (values: BatchFormValues) => {
    try {
      const token = await getBackendToken();
      await apiRequest(`/batches/${id}`, { method: "PATCH", token: token ?? undefined, body: values });
      toast.success("Batch updated");
      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not update the batch");
    }
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading batch…</p>;
  if (!batch) return <p className="text-sm text-destructive">Batch not found.</p>;
  if (batch.status !== "open") {
    return <p className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">Only open batches can be edited.</p>;
  }

  return <BatchForm initial={batch} submitLabel="Save changes" onSubmit={onSubmit} />;
}
