import { StatGridSkeleton, TableSkeleton } from "@/components/dashboard/dashboard-data-states";
import { PageHeader } from "@/components/shared/page-header";

export default function DashboardLoading() {
  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Workspace" title="Loading…" description="Preparing your dashboard." />
      <StatGridSkeleton />
      <TableSkeleton />
    </section>
  );
}
