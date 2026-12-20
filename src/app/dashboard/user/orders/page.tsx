import { UserOrderList } from "@/components/dashboard/user-order-list";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "My orders" };

export default function MyOrdersPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Buyer workspace"
        title="My Orders"
        description="All of your harvest pre-orders, with status and payment details."
      />
      <UserOrderList />
    </section>
  );
}
