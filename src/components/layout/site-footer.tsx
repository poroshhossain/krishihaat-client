import Link from "next/link";

import { APP_NAME } from "@/constants/app";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>{APP_NAME} — pre-order the harvest, support local farmers.</p>
        <nav className="flex gap-4" aria-label="Footer navigation">
          <Link href="/crops" className="hover:text-foreground">
            Crops
          </Link>
          <Link href="/batches" className="hover:text-foreground">
            Harvests
          </Link>
          <Link href="/dashboard" className="hover:text-foreground">
            Dashboard
          </Link>
        </nav>
      </div>
    </footer>
  );
}
