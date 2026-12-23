import type { Metadata } from "next";
import { Suspense } from "react";

import { BatchCard } from "@/components/batches/batch-card";
import { BatchCatalogueShell } from "@/components/batches/batch-catalogue-shell";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RetryError } from "@/components/shared/retry-error";
import { UrlPagination } from "@/components/shared/url-pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getOpenBatches } from "@/services/batches";
import type { Batch, BatchPage } from "@/types/api";

export const metadata: Metadata = {
  title: "Harvest batches",
  description: "Browse open harvests from verified grower groups across Bangladesh.",
};

type Query = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function BatchesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  const search = one(params.search) ?? "";
  const category = one(params.category) ?? undefined;
  const district = one(params.district) ?? undefined;
  const inStock = one(params.inStock) === "true";
  const sortRaw = one(params.sort);
  const sort =
    sortRaw === "price-asc" || sortRaw === "price-desc" || sortRaw === "latest" || sortRaw === "harvest-asc"
      ? sortRaw
      : "harvest-asc";
  const page = Math.max(1, Number(one(params.page)) || 1);
  const limit = 9;

  let result: BatchPage | null = null;
  try {
    result = await getOpenBatches({ search, category, district, inStock, sort, page, limit });
  } catch {
    result = null;
  }

  const batches: Batch[] = result?.batches ?? [];
  const totalPages = result?.totalPages ?? 1;

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <PageHeader
          eyebrow="Harvest marketplace"
          title="Open harvests"
          description="Reserve seasonal produce directly from verified grower groups. Every price and quantity comes from the marketplace API."
        />

        <Suspense fallback={<Skeleton className="h-16 w-full rounded-xl" />}>
          <BatchCatalogueShell total={result?.total ?? 0}>
            {!result ? (
              <RetryError />
            ) : batches.length === 0 ? (
              <EmptyState
                title="No harvests match your filters"
                description="Growers are preparing their next batches. Try a different search, category or district."
              />
            ) : (
              <div className="space-y-6">
                <p className="type-caption text-muted-foreground">
                  {result.total} {result.total === 1 ? "harvest" : "harvests"} found · Page {result.page} of {Math.max(totalPages, 1)}
                </p>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {batches.map((batch) => (
                    <BatchCard key={batch._id} batch={batch} />
                  ))}
                </div>
                <Suspense fallback={null}>
                  <UrlPagination page={result.page} totalPages={totalPages} />
                </Suspense>
              </div>
            )}
          </BatchCatalogueShell>
        </Suspense>
      </Container>
    </section>
  );
}
