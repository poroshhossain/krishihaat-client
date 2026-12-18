import { EmptyState } from "@/components/shared/empty-state";

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Role-specific overview will appear here.</p>
      </div>
      <EmptyState
        title="Dashboard setup in progress"
        description="Buyer, operator and admin areas are added in the next phases."
      />
    </section>
  );
}
