import Link from "next/link";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { AddBatchForm } from "@/components/operator/add-batch-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Add batch" };

export default function AddBatchPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/dashboard/operator">← Back to grower dashboard</Link>
        </Button>
        <PageHeader
          eyebrow="Harvests"
          title="Add a batch"
          description="Publish a harvest for buyers to pre-order. Only verified grower groups can create batches."
        />
      </div>

      <PermissionGuard allow="batchManager">
        <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
          <AddBatchForm />
        </div>
      </PermissionGuard>
    </section>
  );
}
