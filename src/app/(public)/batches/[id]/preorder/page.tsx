import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BatchDetailImage } from "@/components/batches/batch-detail-image";
import { PreOrderForm } from "@/components/orders/pre-order-form";
import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { RetryError } from "@/components/shared/retry-error";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/dashboard-access";
import { formatBDT } from "@/lib/format";
import { ApiRequestError } from "@/services/api";
import { getBatchById } from "@/services/batches";

export const metadata: Metadata = { title: "Pre-order harvest" };

// Auth gating happens at the top of this page; there is no static shell to
// stream before the session check completes.
export const instant = false;

export default async function PreOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["user"]);
  const { id } = await params;

  let batch;
  let failed = false;
  try {
    batch = await getBatchById(id);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    failed = true;
  }

  if (failed || !batch) {
    return (
      <section className="py-16">
        <Container><RetryError title="Couldn't load this harvest" /></Container>
      </section>
    );
  }

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href={`/batches/${id}`}>← Back to harvest</Link>
        </Button>
        <PageHeader
          eyebrow="Pre-order"
          title={batch.title}
          description="Confirm your delivery details and quantity. Payment is handled securely by Stripe Checkout."
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary">
              <BatchDetailImage src={batch.image} alt={batch.title} />
            </div>
            <div className="rounded-xl border bg-card p-4 text-sm card-shadow">
              <p className="type-caption text-muted-foreground">Harvest summary</p>
              <p className="mt-1 text-base font-semibold">{formatBDT(batch.pricePerKg)} / kg</p>
              <p className="text-muted-foreground">{batch.farmName} · {batch.district}</p>
              <p className="text-muted-foreground">{batch.availableKg} kg available</p>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
            <PreOrderForm batch={batch} />
          </div>
        </div>
      </Container>
    </section>
  );
}
