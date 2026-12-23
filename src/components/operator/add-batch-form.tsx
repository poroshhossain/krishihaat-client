"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { BatchForm, type BatchFormValues } from "@/components/batches/batch-form";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Batch } from "@/types/api";

export function AddBatchForm() {
  const router = useRouter();

  const onSubmit = async (values: BatchFormValues) => {
    try {
      const token = await getBackendToken();
      await apiRequest<Batch>("/batches", { method: "POST", body: values, token: token ?? undefined });
      toast.success("Your batch is live");
      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not publish the batch");
    }
  };

  return <BatchForm submitLabel="Publish batch" onSubmit={onSubmit} />;
}
