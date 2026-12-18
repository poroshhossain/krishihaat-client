import { EmptyState } from "@/components/shared/empty-state";

export default function CropsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Crop catalogue</h1>
      <EmptyState
        title="Catalogue setup in progress"
        description="Active crops will be listed here from the backend API."
      />
    </section>
  );
}
