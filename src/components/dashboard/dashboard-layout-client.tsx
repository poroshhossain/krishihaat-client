"use client";

import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ReactNode } from "react";
import { useState } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { DashboardNavItem } from "@/components/dashboard/dashboard-sidebar";
import { useAuthorization } from "@/hooks/use-authorization";
import { authClient } from "@/lib/auth-client";
import { clearBackendTokenCache } from "@/lib/auth-utils";
import { dashboardNavItems } from "@/lib/dashboard-nav";
import { dashboardHome, dashboardProfile } from "@/lib/navigation";
import type { SafeUser } from "@/lib/session-user";

function pageMeta(pathname: string): { title: string; description: string } {
  if (pathname.includes("/dashboard/operator/add-batch")) {
    return { title: "Add batch", description: "Publish a new harvest for buyers" };
  }
  if (pathname.startsWith("/dashboard/admin")) {
    return { title: "Admin workspace", description: "Manage KrishiHaat operations" };
  }
  if (pathname.startsWith("/dashboard/operator")) {
    return { title: "Grower workspace", description: "Manage your harvests and orders" };
  }
  return { title: "My workspace", description: "Your KrishiHaat account" };
}

export function DashboardLayoutClient({
  children,
  user: serverUser,
}: {
  children: ReactNode;
  user?: SafeUser | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user: clientUser } = useAuthorization();
  const [signingOut, setSigningOut] = useState(false);
  const user = serverUser ?? clientUser;
  const role = user?.role ?? "user";
  const meta = pageMeta(pathname);
  const items: DashboardNavItem[] = dashboardNavItems(role);

  const onSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Could not sign out");
        return;
      }
      clearBackendTokenCache();
      toast.success("Signed out");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <DashboardShell
      items={items}
      title={meta.title}
      description={meta.description}
      user={
        user
          ? { name: user.name, email: user.email, role: user.role, image: user.image ?? undefined }
          : undefined
      }
      dashboardHref={dashboardHome(role)}
      profileHref={dashboardProfile(role)}
      signingOut={signingOut}
      onSignOut={user ? () => void onSignOut() : undefined}
    >
      {children}
    </DashboardShell>
  );
}
