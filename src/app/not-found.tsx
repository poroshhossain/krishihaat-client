import Link from "next/link";

import { NotFoundIllustration } from "@/components/shared/illustrations";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <NotFoundIllustration className="w-full max-w-sm" />
      <div className="space-y-2">
        <h1 className="type-h1">This field is empty</h1>
        <p className="mx-auto max-w-md type-body text-muted-foreground">
          The page you are looking for may have moved, or the harvest may no longer be available.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </div>
    </main>
  );
}
