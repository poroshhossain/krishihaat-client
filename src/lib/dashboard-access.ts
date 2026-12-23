import { redirect } from "next/navigation";

import { dashboardHome } from "@/lib/navigation";
import { getServerSession } from "@/lib/server-auth";
import type { AppRole, SafeUser } from "@/lib/session-user";

/**
 * Server-side authorization for dashboard routes. Each role-scoped layout
 * calls this; a client guard is only a UX convenience, never the boundary.
 */
export async function requireRole(allowed: readonly AppRole[]): Promise<SafeUser> {
  const user = await getServerSession();
  if (!user) redirect("/login");
  if (!allowed.includes(user.role)) redirect(dashboardHome(user.role));
  return user;
}
