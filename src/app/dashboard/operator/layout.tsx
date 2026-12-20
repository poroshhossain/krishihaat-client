import type { ReactNode } from "react";

import { requireRole } from "@/lib/dashboard-access";

export default async function OperatorDashboardLayout({ children }: { children: ReactNode }) {
  await requireRole(["operator"]);
  return children;
}
