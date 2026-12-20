import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Manage users" };

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="Manage Users"
      description="Review accounts and operator verification requests."
    />
  );
}
