import { cookies } from "next/headers";

import { env } from "@/lib/env";
import { toSafeUser, type SafeUser } from "@/lib/session-user";

/**
 * Server-side session retrieval. The Next.js server asks the Express server
 * for the session using the browser's cookie — no client claim is trusted.
 */
export async function getServerSession(): Promise<SafeUser | null> {
  const store = await cookies();
  const cookie = store
    .getAll()
    .map((item) => `${item.name}=${item.value}`)
    .join("; ");
  if (!cookie) return null;

  try {
    const response = await fetch(`${env.authUrl}/api/auth/get-session`, {
      headers: { cookie, accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const session = (await response.json()) as { user?: Record<string, unknown> } | null;
    if (!session?.user) return null;
    return toSafeUser(session.user as Parameters<typeof toSafeUser>[0]);
  } catch {
    return null;
  }
}
