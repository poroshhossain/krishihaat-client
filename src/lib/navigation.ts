import type { AppRole } from "@/lib/session-user";

export type { AppRole };

export const DASHBOARD_HOME: Record<AppRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function dashboardHome(role: AppRole): string {
  return DASHBOARD_HOME[role];
}

export function dashboardProfile(role: AppRole): string {
  return `${DASHBOARD_HOME[role]}/profile`;
}

export const ROLE_LABEL: Record<AppRole, string> = {
  user: "Buyer",
  operator: "Grower",
  admin: "Admin",
};

export const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const;
