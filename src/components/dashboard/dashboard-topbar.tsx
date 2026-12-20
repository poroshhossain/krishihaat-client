"use client";

import { ArrowLeft, Menu } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { AvatarDropdown } from "@/components/shared/avatar-dropdown";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DashboardTopbar({
  title,
  description,
  onMenuClick,
  user,
  dashboardHref = "/dashboard/user",
  profileHref = "/dashboard/user/profile",
  signingOut = false,
  onSignOut,
  actions,
  className,
}: {
  title: string;
  description?: string;
  onMenuClick: () => void;
  user?: { name: string; email: string; image?: string; role: "user" | "operator" | "admin" };
  dashboardHref?: string;
  profileHref?: string;
  signingOut?: boolean;
  onSignOut?: () => void;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur sm:px-6 lg:px-8",
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu aria-hidden="true" />
      </Button>

      <Button asChild variant="ghost" size="icon-sm" className="hidden sm:inline-flex">
        <Link href="/" aria-label="Back to home">
          <ArrowLeft aria-hidden="true" />
        </Link>
      </Button>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{title}</p>
        {description ? (
          <p className="hidden truncate text-xs text-muted-foreground sm:block">{description}</p>
        ) : null}
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden w-48 md:block lg:w-64">
          <SearchInput placeholder="Search…" aria-label="Search dashboard" />
        </div>
        {actions}
        {user ? (
          <div className="flex items-center gap-2">
            <AvatarDropdown
              name={user.name}
              email={user.email}
              image={user.image}
              role={user.role}
              dashboardHref={dashboardHref}
              profileHref={profileHref}
              onSignOut={onSignOut}
              signingOut={signingOut}
            />
          </div>
        ) : null}
      </div>
    </header>
  );
}
