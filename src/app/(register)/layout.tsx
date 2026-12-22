import type { ReactNode } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterBrandPanel } from "@/components/auth/register-brand-panel";

export default function RegisterRouteLayout({ children }: { children: ReactNode }) {
  return <AuthShell brand={<RegisterBrandPanel />}>{children}</AuthShell>;
}
