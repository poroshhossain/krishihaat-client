import type { Metadata } from "next";

import { LoginBrandPanel } from "@/components/auth/login-brand-panel";
import { LoginForm } from "@/components/forms/login-form";
import { Logo } from "@/components/layout/logo";
import { env } from "@/lib/env";
import { sanitizeRedirectPath } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your KrishiHaat account.",
};

type LoginPageProps = {
  searchParams: Promise<{ redirect?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawRedirect = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
  const redirectTo = sanitizeRedirectPath(rawRedirect);

  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <LoginBrandPanel />

      <section className="flex min-h-screen flex-col px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="flex flex-1 items-center justify-center py-8 lg:py-0">
          <div className="w-full max-w-xl">
            <header className="mb-7 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Welcome back
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Sign in to KrishiHaat
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Your orders, harvests and grower tools are waiting. Pick up right where you left
                off.
              </p>
            </header>

            {redirectTo ? (
              <p className="mb-5 rounded-lg border border-primary/20 bg-secondary/60 px-4 py-3 text-xs text-foreground/80">
                You&apos;ll return to <span className="font-medium text-primary">{redirectTo}</span>{" "}
                after signing in.
              </p>
            ) : null}

            <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
              <LoginForm redirectTo={redirectTo} googleEnabled={env.googleOAuthEnabled} />
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
              Protected actions are always verified by the server. Your role and permissions come
              from your account, not from the browser.
            </p>

          </div>
        </div>
      </section>
    </main>
  );
}
