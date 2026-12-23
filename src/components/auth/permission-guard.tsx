"use client";

import { AlertTriangle, LoaderCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { VERIFICATION_MESSAGE } from "@/constants/app";
import { useAuthorization } from "@/hooks/use-authorization";
import { dashboardHome } from "@/lib/navigation";
import type { SafeUser } from "@/lib/auth-utils";
import {
  canAccessAdminArea,
  canAccessBuyerArea,
  canAccessOperatorArea,
  canManageBatches,
} from "@/lib/permissions";

export type PermissionRule =
  | "authenticated"
  | "buyer"
  | "operator"
  | "verifiedOperator"
  | "admin"
  | "batchManager";

const ruleLabels: Record<PermissionRule, string> = {
  authenticated: "a signed-in account",
  buyer: "a buyer account",
  operator: "a grower account",
  verifiedOperator: "a verified grower account",
  admin: "an administrator account",
  batchManager: "a verified grower or administrator account",
};

const satisfies = (rule: PermissionRule, user: SafeUser): boolean => {
  switch (rule) {
    case "authenticated":
      return true;
    case "buyer":
      return canAccessBuyerArea(user);
    case "operator":
      return canAccessOperatorArea(user);
    case "verifiedOperator":
      return user.role === "operator" && user.isVerified;
    case "admin":
      return canAccessAdminArea(user);
    case "batchManager":
      return canManageBatches(user);
  }
};

function GuardMessage({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="flex min-h-[50vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center card-shadow">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          {icon}
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        {action ? <div className="mt-6">{action}</div> : null}
      </div>
    </section>
  );
}

/**
 * Reusable frontend route guard. It improves UX only — the Express API re-checks
 * the verified JWT and DB-backed role/isVerified on every protected request.
 */
export function PermissionGuard({
  allow,
  children,
}: {
  allow: PermissionRule | PermissionRule[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { user, isPending } = useAuthorization();
  const rules = Array.isArray(allow) ? allow : [allow];

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
        <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">Checking your session…</span>
      </div>
    );
  }

  if (!user) {
    return (
      <GuardMessage
        icon={<ShieldCheck className="size-5" aria-hidden="true" />}
        title="Sign in required"
        description="Sign in to access this part of KrishiHaat."
        action={
          <Button asChild>
            <Link href={`/login?redirect=${encodeURIComponent(pathname)}`}>Sign in</Link>
          </Button>
        }
      />
    );
  }

  if (rules.some((rule) => satisfies(rule, user))) return <>{children}</>;

  if (user.role === "operator" && !user.isVerified) {
    return (
      <GuardMessage
        icon={<AlertTriangle className="size-5 text-warning" aria-hidden="true" />}
        title="Verification required"
        description={VERIFICATION_MESSAGE}
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/operator">Back to grower dashboard</Link>
          </Button>
        }
      />
    );
  }

  return (
    <GuardMessage
      icon={<AlertTriangle className="size-5 text-warning" aria-hidden="true" />}
      title="You don't have access"
      description={`This area requires ${rules.map((rule) => ruleLabels[rule]).join(" or ")}.`}
      action={
        <Button asChild variant="outline">
          <Link href={dashboardHome(user.role)}>Go to dashboard</Link>
        </Button>
      }
    />
  );
}
