"use client";

import { authClient } from "@/lib/auth-client";
import { canManageBatches as hasBatchPermission } from "@/lib/permissions";

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  isVerified: boolean;
  farmName?: string | null;
};

type SessionUserLike = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  isVerified?: boolean | null;
  farmName?: string | null;
};

/** Only non-sensitive identity/authorization fields ever leave this module. */
export function toSafeUser(user: SessionUserLike): SafeUser {
  const role =
    user.role === "operator" || user.role === "admin" ? user.role : "user";
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    isVerified: Boolean(user.isVerified),
    farmName: user.farmName ?? undefined,
  };
}

const TOKEN_TTL_MS = 10 * 60 * 1000; // safely below the 15-minute JWT expiry

let cachedToken: string | null = null;
let cachedAt = 0;
let inFlight: Promise<string | null> | null = null;

/** Returns a freshly signed JWT for the Express API. Never stored in localStorage. */
export async function getBackendToken(forceRefresh = false): Promise<string | null> {
  if (
    !forceRefresh &&
    cachedToken &&
    Date.now() - cachedAt < TOKEN_TTL_MS
  ) {
    return cachedToken;
  }
  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        cachedToken = null;
        cachedAt = 0;
        return null;
      }
      cachedToken = data.token;
      cachedAt = Date.now();
      return cachedToken;
    } catch {
      cachedToken = null;
      cachedAt = 0;
      return null;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

export function clearBackendTokenCache(): void {
  cachedToken = null;
  cachedAt = 0;
  inFlight = null;
}

export function canManageBatches(user: SafeUser | null): boolean {
  return hasBatchPermission(user);
}
