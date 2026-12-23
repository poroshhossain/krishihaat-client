"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { clearBackendTokenCache } from "@/lib/auth-utils";

export function LogoutButton({ variant = "outline" }: { variant?: "outline" | "ghost" | "destructive" }) {
  const router = useRouter();

  const onLogout = async () => {
    const { error } = await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          clearBackendTokenCache();
          toast.success("Signed out");
          router.replace("/login");
          router.refresh();
        },
      },
    });
    if (error) toast.error(error.message ?? "Could not sign out");
  };

  return (
    <Button type="button" variant={variant} size="sm" onClick={() => void onLogout()}>
      <LogOut aria-hidden="true" />
      Sign out
    </Button>
  );
}
