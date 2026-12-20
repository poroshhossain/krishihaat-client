import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "All batches" };

export default function AdminBatchesPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="All Batches"
      description="Moderate harvests published across the marketplace."
    />
  );
}
