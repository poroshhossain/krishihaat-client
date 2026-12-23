import { AdminBatchesPanel } from "@/components/dashboard/admin-lists";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "All batches" };

export default function AdminBatchesPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Admin workspace" title="All Batches" description="Read-only view of every harvest across the marketplace." />
      <AdminBatchesPanel />
    </section>
  );
}
