import { AdminCropsPanel } from "@/components/dashboard/admin-crops-panel";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Manage crops" };

export default function AdminCropsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Admin workspace" title="Manage Crops" description="Maintain the crop catalogue used by grower batches." />
      <AdminCropsPanel />
    </section>
  );
}
