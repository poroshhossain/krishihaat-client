"use client";

import { LayoutDashboard, Plus, ShieldCheck, Sprout } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardNavItem } from "@/components/dashboard/dashboard-sidebar";
import { LogoutButton } from "@/components/forms/logout-button";
import { useAuthorization } from "@/hooks/use-authorization";

function pageMeta(pathname: string): { title: string; description: string } {
  if (pathname.startsWith("/dashboard/batches/add")) {
    return { title: "Add batch", description: "Publish a new harvest for buyers" };
  }
  if (pathname.startsWith("/dashboard/operator")) {
    return { title: "Grower dashboard", description: "Manage your harvests and orders" };
  }
  return { title: "Dashboard", description: "Your KrishiHaat workspace" };
}

export function DashboardLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthorization();
  const meta = pageMeta(pathname);

  const items: DashboardNavItem[] =
    user?.role === "operator"
      ? [
          { label: "Grower overview", href: "/dashboard/operator", icon: Sprout },
          { label: "Add batch", href: "/dashboard/batches/add", icon: Plus },
        ]
      : user?.role === "admin"
        ? [{ label: "Admin overview", href: "/dashboard", icon: ShieldCheck }]
        : [{ label: "Overview", href: "/dashboard", icon: LayoutDashboard }];

  return (
    <DashboardShell
      items={items}
      title={meta.title}
      description={meta.description}
      user={user ? { name: user.name, email: user.email } : undefined}
      actions={<LogoutButton variant="ghost" />}
    >
      {children}
    </DashboardShell>
  );
}
