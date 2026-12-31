import { redirect } from "next/navigation";

import { requireRole } from "@/lib/dashboard-access";
import { dashboardHome } from "@/lib/navigation";

export const instant = false;

export default async function DashboardPage() {
  const user = await requireRole(["user", "operator", "admin"]);
  redirect(dashboardHome(user.role));
}
