"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import type { DashboardNavItem } from "@/lib/dashboard-nav";
import { cn } from "@/lib/utils";

export type { DashboardNavItem } from "@/lib/dashboard-nav";

export function DashboardNav({
  items,
  collapsed = false,
  onNavigate,
}: {
  items: DashboardNavItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200",
              collapsed && "justify-center px-0",
              active
                ? "bg-primary text-primary-foreground shadow-soft"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            {active && !reduceMotion ? (
              <motion.span
                layoutId="dashboard-nav-active"
                className="absolute inset-0 rounded-lg bg-primary"
                style={{ zIndex: -1 }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            ) : null}
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardSidebar({
  items,
  collapsed,
  onToggle,
  className,
}: {
  items: DashboardNavItem[];
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col gap-6 border-r bg-sidebar p-4 text-sidebar-foreground transition-[width] duration-200 ease-out lg:flex",
        collapsed ? "w-[4.5rem]" : "w-64",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Logo showName={!collapsed} href="/" />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden="true" />
          ) : (
            <PanelLeftClose aria-hidden="true" />
          )}
        </Button>
      </div>
      <DashboardNav items={items} collapsed={collapsed} />
    </aside>
  );
}
