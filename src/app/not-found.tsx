import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-sm font-medium text-primary">404</span>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        The page you are looking for may have moved, or the harvest may no longer be available.
      </p>
      <Button asChild>
        <Link href="/">Back to KrishiHaat</Link>
      </Button>
    </main>
  );
}
