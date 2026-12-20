import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Buyer workspace"
      title="Payments"
      description="Review your SSLCommerz payment history."
    />
  );
}
