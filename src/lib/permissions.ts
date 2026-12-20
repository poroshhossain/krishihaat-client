import type { AppRole } from "@/lib/session-user";

export type { AppRole };

/** Narrow identity used for UI gating. Never an authorization boundary. */
export interface SessionIdentity {
  role: AppRole;
  isVerified: boolean;
}

export const isVerifiedOperator = (user: SessionIdentity | null): boolean =>
  Boolean(user && user.role === "operator" && user.isVerified);

/** Verified operators and admins may create/manage batches. */
export const canManageBatches = (user: SessionIdentity | null): boolean =>
  Boolean(user && (user.role === "admin" || isVerifiedOperator(user)));

export const canAccessOperatorArea = (user: SessionIdentity | null): boolean =>
  Boolean(user && user.role === "operator");

export const canAccessAdminArea = (user: SessionIdentity | null): boolean =>
  Boolean(user && user.role === "admin");

export const canAccessBuyerArea = (user: SessionIdentity | null): boolean =>
  Boolean(user && user.role === "user");
