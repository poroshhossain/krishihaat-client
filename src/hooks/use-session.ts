"use client";

import { authClient } from "@/lib/auth-client";

export function useSession() {
  return authClient.useSession();
}

export function useCurrentUser() {
  const { data } = useSession();
  return data?.user ?? null;
}
