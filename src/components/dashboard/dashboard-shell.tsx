"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useState } from "react";

import { DashboardNav, DashboardSidebar, type DashboardNavItem } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { Logo } from "@/components/layout/logo";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * Dashboard-only design shell: collapsible desktop sidebar, responsive
 * topbar and a mobile navigation sheet. Public pages use the marketing shell.
 */
export function DashboardShell({
  items,
  title,
  description,
  user,
  dashboardHref,
  profileHref,
  signingOut,
  onSignOut,
  actions,
  children,
  className,
}: {
  items: DashboardNavItem[];
  title: string;
  description?: string;
  user?: { name: string; email: string; image?: string; role: "user" | "operator" | "admin" };
  dashboardHref?: string;
  profileHref?: string;
  signingOut?: boolean;
  onSignOut?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("flex min-h-screen bg-background", className)}>
      <DashboardSidebar
        items={items}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          title={title}
          description={description}
          onMenuClick={() => setMobileOpen(true)}
          user={user}
          dashboardHref={dashboardHref}
          profileHref={profileHref}
          signingOut={signingOut}
          onSignOut={onSignOut}
          actions={actions}
        />
        <motion.main
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </motion.main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar text-sidebar-foreground">
          <SheetTitle className="mb-6">
            <Logo href="/" />
          </SheetTitle>
          <DashboardNav items={items} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
