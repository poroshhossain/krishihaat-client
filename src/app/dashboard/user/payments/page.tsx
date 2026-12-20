import { UserPaymentList } from "@/components/dashboard/user-payment-list";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Payment history" };

export default function PaymentsPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Buyer workspace"
        title="Payments"
        description="Your secure SSLCommerz payment history."
      />
      <UserPaymentList />
    </section>
  );
}
