import { StatGridSkeleton, TableSkeleton } from "@/components/dashboard/dashboard-data-states";

export default function BuyerDashboardLoading() {
  return (
    <section className="space-y-6">
      <StatGridSkeleton />
      <TableSkeleton />
    </section>
  );
}
