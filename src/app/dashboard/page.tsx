import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Your workspace"
        title="Dashboard"
        description="Role-specific overview will appear here."
      />
      <EmptyState
        title="Dashboard setup in progress"
        description="Buyer, operator and admin areas are added in the next phases."
      />
    </section>
  );
}
