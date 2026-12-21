import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function AssistantLoading() {
  return (
    <Container className="space-y-6 py-12">
      <div className="space-y-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <div className="mx-auto h-[70vh] w-full max-w-4xl space-y-4 rounded-2xl border bg-card p-6 card-shadow">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="ml-auto h-10 w-1/3" />
        <Skeleton className="h-20 w-2/3" />
      </div>
    </Container>
  );
}
