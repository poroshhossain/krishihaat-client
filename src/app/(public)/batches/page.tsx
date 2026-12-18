import { EmptyState } from "@/components/shared/empty-state";

export default function BatchesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Open harvests</h1>
      <EmptyState
        title="Harvest listings setup in progress"
        description="Search, filters and pagination will use the backend API here."
      />
    </section>
  );
}
