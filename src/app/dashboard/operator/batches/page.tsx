import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "My batches" };

export default function MyBatchesPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Grower workspace"
      title="My Batches"
      description="Manage the harvests published by your grower group."
    />
  );
}
