"use client";

import { useSession } from "@/hooks/use-session";
import { toSafeUser, type SafeUser } from "@/lib/auth-utils";
import {
  canAccessAdminArea,
  canAccessBuyerArea,
  canAccessOperatorArea,
  canManageBatches,
  isVerifiedOperator,
} from "@/lib/permissions";

/** Type-safe, centralized view of the current session's permissions. */
export function useAuthorization() {
  const session = useSession();
  const user: SafeUser | null = session.data?.user
    ? toSafeUser(session.data.user)
    : null;

  return {
    ...session,
    user,
    isAuthenticated: Boolean(user),
    canManageBatches: canManageBatches(user),
    canAccessOperatorArea: canAccessOperatorArea(user),
    canAccessAdminArea: canAccessAdminArea(user),
    canAccessBuyerArea: canAccessBuyerArea(user),
    isVerifiedOperator: isVerifiedOperator(user),
  };
}
