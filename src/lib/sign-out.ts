"use client";

import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { clearBackendTokenCache } from "@/lib/auth-utils";

/** Shared sign-out flow for the public navbar and dashboard shell. */
export async function signOutAndRedirect(redirect: (path: string) => void): Promise<boolean> {
  try {
    const { error } = await authClient.signOut();
    if (error) {
      clearBackendTokenCache();
      toast.error(error.message ?? "Could not sign out");
      return false;
    }
    clearBackendTokenCache();
    toast.success("Signed out");
    redirect("/login");
    return true;
  } catch (cause) {
    clearBackendTokenCache();
    toast.error(authErrorMessage(cause, "Could not sign out. Please try again."));
    return false;
  }
}
