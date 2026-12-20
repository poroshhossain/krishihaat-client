import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Manage crops" };

export default function AdminCropsPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="Manage Crops"
      description="Maintain the crop catalogue used by grower batches."
    />
  );
}
