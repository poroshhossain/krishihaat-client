import type { ReactNode } from "react";

import { requireRole } from "@/lib/dashboard-access";

export default async function UserDashboardLayout({ children }: { children: ReactNode }) {
  await requireRole(["user"]);
  return children;
}
