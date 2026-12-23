import type { ReactNode } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginBrandPanel } from "@/components/auth/login-brand-panel";

export default function LoginRouteLayout({ children }: { children: ReactNode }) {
  return <AuthShell brand={<LoginBrandPanel />}>{children}</AuthShell>;
}
