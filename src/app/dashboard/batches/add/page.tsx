import Link from "next/link";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { AddBatchForm } from "@/components/operator/add-batch-form";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Add batch" };

export default function AddBatchPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/dashboard/operator">← Back to grower dashboard</Link>
        </Button>
        <h1 className="text-3xl font-semibold tracking-tight">Add a batch</h1>
        <p className="text-sm text-muted-foreground">
          Publish a harvest for buyers to pre-order. Only verified grower groups can create batches.
        </p>
      </div>

      <PermissionGuard allow="batchManager">
        <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
          <AddBatchForm />
        </div>
      </PermissionGuard>
    </section>
  );
}
