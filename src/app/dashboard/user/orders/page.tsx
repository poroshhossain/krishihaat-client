import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";

export const metadata = { title: "My orders" };

export default function MyOrdersPage() {
  return (
    <DashboardPlaceholder
      eyebrow="Buyer workspace"
      title="My Orders"
      description="Track the harvests you have pre-ordered."
    />
  );
}
