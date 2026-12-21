import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Generic public/dashboard page skeleton used by route-level loading.tsx files. */
export function PageSkeleton({ cards = 0 }: { cards?: number }) {
  return (
    <Container className="space-y-8 py-12 sm:py-16">
      <div className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      {cards > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
          {Array.from({ length: cards }).map((_, index) => (
            <div key={index} className="space-y-3 rounded-xl border bg-card p-5 card-shadow">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-3 rounded-xl border bg-card p-3 card-shadow">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </Container>
  );
}
