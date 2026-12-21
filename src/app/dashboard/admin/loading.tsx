import { StatGridSkeleton, TableSkeleton } from "@/components/dashboard/dashboard-data-states";

export default function AdminDashboardLoading() {
  return (
    <section className="space-y-6">
      <StatGridSkeleton count={5} />
      <TableSkeleton />
    </section>
  );
}
