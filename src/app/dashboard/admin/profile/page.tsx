import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Admin profile" };

export default function AdminProfilePage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="Profile"
      description="Manage your administrator account."
    />
  );
}
