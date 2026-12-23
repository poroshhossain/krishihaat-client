import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function BatchDetailLoading() {
  return (
    <Container className="space-y-6 py-12">
      <Skeleton className="h-9 w-36" />
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </Container>
  );
}
