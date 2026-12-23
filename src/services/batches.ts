import { apiRequest } from "@/services/api";
import type { Batch, BatchPage, Crop } from "@/types/api";

export type OpenBatchParams = {
  page?: number;
  limit?: number;
  sort?: "price-asc" | "price-desc" | "harvest-asc" | "latest";
  inStock?: boolean;
  search?: string;
  category?: string;
  district?: string;
};

/** Public catalogue: the Express server always restricts results to open batches. */
export function getOpenBatches(params: OpenBatchParams = {}): Promise<BatchPage> {
  return apiRequest<BatchPage>("/batches", {
    query: {
      page: params.page,
      limit: params.limit,
      sort: params.sort,
      inStock: params.inStock ? "true" : undefined,
      search: params.search,
      category: params.category,
      district: params.district,
    },
  });
}

export function getBatchById(id: string): Promise<Batch> {
  return apiRequest<Batch>(`/batches/${encodeURIComponent(id)}`);
}

export function getActiveCrops(params: { category?: string } = {}): Promise<Crop[]> {
  return apiRequest<Crop[]>("/crops", { query: { category: params.category } });
}
