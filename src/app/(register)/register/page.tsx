import type { Metadata } from "next";

import { RegisterBrandPanel } from "@/components/auth/register-brand-panel";
import { RegisterForm } from "@/components/forms/register-form";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Join KrishiHaat as a buyer or a verified grower group.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <RegisterBrandPanel />

      <section className="flex min-h-screen flex-col px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="flex flex-1 items-center justify-center py-8 lg:py-0">
          <div className="w-full max-w-xl">
            <header className="mb-7 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Join the harvest
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Create your account
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Reserve fresh harvests as a buyer, or publish your farm&apos;s produce as a grower
                group. Setup takes less than a minute.
              </p>
            </header>

            <div className="rounded-2xl border bg-card p-6 card-shadow sm:p-8">
              <RegisterForm />
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
              Your role is confirmed by KrishiHaat. Admin access is never granted through public
              registration.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
