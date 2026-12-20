"use client";

import { LayoutDashboard, LoaderCircle, LogOut, UserRound } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABEL, type AppRole } from "@/lib/navigation";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AvatarDropdown({
  name,
  email,
  image,
  role,
  dashboardHref,
  profileHref,
  onSignOut,
  signingOut = false,
}: {
  name: string;
  email: string;
  image?: string;
  role: AppRole;
  dashboardHref: string;
  profileHref: string;
  onSignOut?: () => void;
  signingOut?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Open account menu"
      >
        <Avatar className="size-9">
          {image ? <AvatarImage src={image} alt={name} /> : null}
          <AvatarFallback>{initials(name) || "KH"}</AvatarFallback>
        </Avatar>
        <span className="hidden items-center gap-2 sm:flex">
          <span className="max-w-28 truncate text-sm font-medium">{name}</span>
          <Badge variant="soft" className="hidden lg:inline-flex">
            {ROLE_LABEL[role]}
          </Badge>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-1">
          <span className="block truncate text-foreground">{name}</span>
          <span className="block truncate font-normal">{email}</span>
          <Badge variant="soft" className="mt-1.5">
            {ROLE_LABEL[role]}
          </Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={dashboardHref}>
            <LayoutDashboard aria-hidden="true" />
            Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={profileHref}>
            <UserRound aria-hidden="true" />
            Profile
          </Link>
        </DropdownMenuItem>
        {onSignOut ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={onSignOut} disabled={signingOut}>
              {signingOut ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <LogOut aria-hidden="true" />
              )}
              {signingOut ? "Signing out…" : "Logout"}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
