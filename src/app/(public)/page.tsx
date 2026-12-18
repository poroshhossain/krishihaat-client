import Link from "next/link";

import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl space-y-6">
        <p className="text-sm font-medium uppercase tracking-wide text-primary">
          Farm-to-table, before the harvest
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{APP_NAME}</h1>
        <p className="text-lg text-muted-foreground">{APP_TAGLINE}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/batches">Browse open harvests</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/crops">Explore crops</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
