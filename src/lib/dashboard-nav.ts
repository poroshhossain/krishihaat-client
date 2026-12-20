import {
  CreditCard,
  LayoutDashboard,
  Package,
  Plus,
  Settings2,
  ShoppingBag,
  Sprout,
  UserRound,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import type { AppRole } from "@/lib/session-user";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const DASHBOARD_NAV: Record<AppRole, DashboardNavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/user/profile", icon: UserRound },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: Sprout },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: Plus },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
    { label: "Profile", href: "/dashboard/operator/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: UsersRound },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: WalletCards },
    { label: "Profile", href: "/dashboard/admin/profile", icon: Settings2 },
  ],
};

export function dashboardNavItems(role: AppRole): DashboardNavItem[] {
  return DASHBOARD_NAV[role];
}
