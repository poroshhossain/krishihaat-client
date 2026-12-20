import Link from "next/link";

import { BatchOrdersTable } from "@/components/operator/batch-orders-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Batch orders" };

export default async function BatchOrdersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/dashboard/operator/batches">← Back to my batches</Link>
        </Button>
        <PageHeader eyebrow="Grower workspace" title="Batch orders" description="Pre-orders placed against this harvest." />
      </div>
      <BatchOrdersTable batchId={id} />
    </section>
  );
}
