import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Buyer dashboard" };

export default function UserDashboardPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Buyer workspace"
      title="Overview"
      description="Your orders, payments and harvest activity in one place."
    />
  );
}
