import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { Navbar } from "@/components/layout/navbar";

/** Shared marketing shell: sticky navbar, page content and multi-column footer. */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
