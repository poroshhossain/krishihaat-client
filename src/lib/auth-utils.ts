"use client";

import { authClient } from "@/lib/auth-client";
import { canManageBatches as hasBatchPermission } from "@/lib/permissions";
import type { SafeUser } from "@/lib/session-user";

export { toSafeUser, type SafeUser } from "@/lib/session-user";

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
