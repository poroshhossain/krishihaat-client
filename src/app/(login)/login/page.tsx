import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/forms/login-form";
import { env } from "@/lib/env";
import { dashboardHome } from "@/lib/navigation";
import { sanitizeRedirectPath } from "@/lib/redirect";
import { getServerSession } from "@/lib/server-auth";

// The redirect query determines the post-login destination at request time.
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
  const redirectTo = sanitizeRedirectPath(raw);
  const user = await getServerSession();
  if (user) redirect(redirectTo ?? dashboardHome(user.role));

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to continue pre-ordering harvests.</p>
      </div>
      <LoginForm redirectTo={redirectTo} googleEnabled={env.googleOAuthEnabled} />
      <p className="text-center text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
