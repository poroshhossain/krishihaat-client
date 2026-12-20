import type { Metadata } from "next";

import { BatchCard } from "@/components/batches/batch-card";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RetryError } from "@/components/shared/retry-error";
import { getOpenBatches } from "@/services/batches";
import type { Batch } from "@/types/api";

export const metadata: Metadata = {
  title: "Harvest batches",
  description: "Browse open harvests from verified grower groups across Bangladesh.",
};


export default async function BatchesPage() {
  let batches: Batch[] = [];
  let failed = false;

  try {
    batches = (await getOpenBatches({ limit: 24, sort: "latest" })).batches;
  } catch {
    failed = true;
  }

  return (
    <section className="py-12 sm:py-16">
      <Container className="space-y-8">
        <PageHeader
          eyebrow="Harvest marketplace"
          title="Open harvests"
          description="Reserve seasonal produce directly from verified grower groups. Every price and quantity comes from the marketplace API."
        />
        {failed ? (
          <RetryError />
        ) : batches.length === 0 ? (
          <EmptyState
            title="No open harvests yet"
            description="Growers are preparing their next batches. Check back soon for fresh listings."
          />
        ) : (
          <div className="space-y-6">
            <p className="type-caption text-muted-foreground">
              {batches.length} {batches.length === 1 ? "harvest" : "harvests"} available
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard key={batch._id} batch={batch} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
