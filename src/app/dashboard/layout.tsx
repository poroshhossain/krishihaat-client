import type { ReactNode } from "react";

import { DashboardLayoutClient } from "@/components/dashboard/dashboard-layout-client";
import { requireRole } from "@/lib/dashboard-access";

// Session verification happens on the server at request time for every dashboard route.
export const instant = false;

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireRole(["user", "operator", "admin"]);
  return <DashboardLayoutClient user={user}>{children}</DashboardLayoutClient>;
}
