import Link from "next/link";

import { EditBatchForm } from "@/components/operator/edit-batch-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Edit batch" };

export default async function EditBatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/dashboard/operator/my-batches">← Back to my batches</Link>
        </Button>
        <PageHeader
          eyebrow="Harvests"
          title="Edit batch"
          description="Update an open harvest. Quantity cannot drop below sold or reserved stock."
        />
      </div>
      <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
        <EditBatchForm id={id} />
      </div>
    </section>
  );
}
