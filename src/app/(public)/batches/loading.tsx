import { BatchGridSkeleton } from "@/components/shared/batch-grid-skeleton";
import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function BatchesLoading() {
  return (
    <section className="py-12 sm:py-16">
      <Container className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-72 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <BatchGridSkeleton />
      </Container>
    </section>
  );
}
