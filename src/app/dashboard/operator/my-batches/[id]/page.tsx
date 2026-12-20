import Link from "next/link";

import { BatchDetailPanel } from "@/components/operator/batch-detail-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Batch details" };

export default async function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/dashboard/operator/my-batches">← Back to my batches</Link>
        </Button>
        <PageHeader
          eyebrow="Grower workspace"
          title="Batch details"
          description="Orders, stock and revenue for this harvest. Only the owning operator can view it."
        />
      </div>
      <BatchDetailPanel id={id} />
    </section>
  );
}
