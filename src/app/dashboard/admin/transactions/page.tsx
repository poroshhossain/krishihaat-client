import { AdminTransactionsPanel } from "@/components/dashboard/admin-lists";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "Transactions" };

export default function AdminTransactionsPage() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Admin workspace" title="Transactions" description="All SSLCommerz payments recorded by the marketplace." />
      <AdminTransactionsPanel />
    </section>
  );
}
