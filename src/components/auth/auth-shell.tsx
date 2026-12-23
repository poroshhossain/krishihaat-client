import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";

/**
 * Responsive split-screen shell for authentication routes.
 * Desktop shows the farmland brand panel; small screens get a compact
 * header and a padded, full-width form card that never overflows 320px.
 */
export function AuthShell({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden lg:flex-row">
      {brand}
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center bg-background px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <div className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-5 card-shadow sm:p-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
            <Logo />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to home
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
