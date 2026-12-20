import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Admin dashboard" };

export default function AdminDashboardPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="Overview"
      description="Operational health of the KrishiHaat marketplace."
    />
  );
}
