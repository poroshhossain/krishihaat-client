"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { clearBackendTokenCache } from "@/lib/auth-utils";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  rememberMe: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.4Z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 1-3.4 1a5.9 5.9 0 0 1-5.6-4.1H3v2.7A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-3.8V7.5H3a10 10 0 0 0 0 9L6.4 14Z" />
      <path fill="#EA4335" d="M12 6.8c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 3 7.5l3.4 2.7A5.9 5.9 0 0 1 12 6.8Z" />
    </svg>
  );
}

/**
 * Sign-in is handled by the single Better Auth instance on the Express server.
 * `redirectTo` is already sanitized by the page; the role used for the default
 * destination comes from the server-issued session, never from the client.
 */
export function LoginForm({
  redirectTo,
  googleEnabled,
}: {
  redirectTo: string | null;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [googleLoading, setGoogleLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (values: LoginValues) => {
    if (isSubmitting) return;

    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (error) {
        toast.error(error.message ?? "Invalid email or password");
        return;
      }

      clearBackendTokenCache();

      // Role comes from the server-issued session (DB-backed), not the client.
      const session = await authClient.getSession();
      const role = session?.data?.user?.role;
      const destination =
        redirectTo ?? (role === "operator" ? "/dashboard/operator" : "/dashboard");

      toast.success("Welcome back to KrishiHaat");
      router.replace(destination);
      router.refresh();
    } catch {
      toast.error("Could not sign in. Please try again.");
    }
  };

  const onGoogle = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo ?? "/dashboard",
      });
      if (error) toast.error(error.message ?? "Google sign-in failed");
    } catch {
      toast.error("Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Email address
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          <ErrorMessage id="login-email-error" message={errors.email?.message} />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          <ErrorMessage id="login-password-error" message={errors.password?.message} />
        </div>

        {/* Better Auth supports rememberMe; it extends the session lifetime. */}
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 rounded border-input accent-primary focus-visible:ring-2 focus-visible:ring-ring"
            {...register("rememberMe")}
          />
          Keep me signed in
        </label>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? "Signing you in…" : "Sign in"}
        </Button>
      </form>

      {googleEnabled ? (
        <>
          <div className="relative py-1 text-center text-xs text-muted-foreground">
            <span className="relative z-10 bg-card px-2">or continue with</span>
            <span className="absolute left-0 top-1/2 h-px w-full bg-border" aria-hidden="true" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            loading={googleLoading}
            disabled={isSubmitting}
            onClick={() => void onGoogle()}
          >
            <GoogleMark />
            Continue with Google
          </Button>
        </>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
