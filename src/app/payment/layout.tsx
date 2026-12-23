import type { ReactNode } from "react";
import Link from "next/link";

import { APP_NAME } from "@/constants/app";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <Link href="/" className="text-xl font-semibold text-primary">
        {APP_NAME}
      </Link>
      <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-sm">{children}</div>
    </div>
  );
}
