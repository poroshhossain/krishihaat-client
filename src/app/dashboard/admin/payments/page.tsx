import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Transactions" };

export default function AdminPaymentsPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Admin workspace"
      title="Transactions"
      description="Inspect payments and settlement activity."
    />
  );
}
