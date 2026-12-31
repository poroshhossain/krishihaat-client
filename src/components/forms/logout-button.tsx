"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { signOutAndRedirect } from "@/lib/sign-out";

export function LogoutButton({ variant = "outline" }: { variant?: "outline" | "ghost" | "destructive" }) {
  const [signingOut, setSigningOut] = useState(false);

  const onLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOutAndRedirect((path) => {
        window.location.assign(path);
      });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      loading={signingOut}
      onClick={() => void onLogout()}
    >
      <LogOut aria-hidden="true" />
      Sign out
    </Button>
  );
}
