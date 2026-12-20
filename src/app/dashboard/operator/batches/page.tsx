import { OperatorBatchesTable } from "@/components/operator/operator-batches-table";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = { title: "My batches" };

export default function MyBatchesPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Grower workspace"
        title="My Batches"
        description="Manage your harvests, stock and orders."
        actions={<Button asChild><Link href="/dashboard/operator/batches/add">Add batch</Link></Button>}
      />
      <OperatorBatchesTable />
    </section>
  );
}
