"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Circle, ShoppingBasket, Sprout } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { BD_DIVISIONS } from "@/constants/districts";
import { authClient } from "@/lib/auth-client";
import { clearBackendTokenCache } from "@/lib/auth-utils";
import { cn } from "@/lib/utils";

const districtOptions = BD_DIVISIONS.flatMap((division) =>
  division.districts.map((district) => ({
    value: district,
    label: district,
    group: division.name,
  })),
);

const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Use at least 6 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .max(128, "Keep your password under 128 characters"),
    phone: z.string().min(7, "Enter a valid phone number"),
    district: z.string().min(1, "Select your district"),
    role: z.enum(["user", "operator"]),
    farmName: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.role === "operator" && (!values.farmName || values.farmName.trim().length < 2)) {
      ctx.addIssue({
        code: "custom",
        path: ["farmName"],
        message: "Farm or group name is required for operators",
      });
    }
  });

type RegisterValues = z.infer<typeof registerSchema>;

const accountTypes = [
  {
    value: "user" as const,
    label: "Buyer",
    description: "Pre-order fresh harvests",
    icon: ShoppingBasket,
  },
  {
    value: "operator" as const,
    label: "Farmer group",
    description: "Publish and manage harvests",
    icon: Sprout,
  },
];

export function RegisterForm() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { role: "user" },
  });

  const role = useWatch({ control, name: "role" });
  const password = useWatch({ control, name: "password" }) ?? "";
  const passwordRules = [
    { label: "At least 6 characters", met: password.length >= 6 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
  ];

  const onSubmit = async (values: RegisterValues) => {
    if (isSubmitting) return;

    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        district: values.district,
        role: values.role,
        farmName: values.role === "operator" ? values.farmName : undefined,
        callbackURL: "/dashboard",
      });

      if (error) {
        toast.error(error.message ?? "Could not create your account");
        return;
      }

      clearBackendTokenCache();
      toast.success(
        values.role === "operator"
          ? "Your farm group is registered. An admin will verify it before you publish harvests."
          : "Welcome to KrishiHaat — your account is ready.",
      );
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Full name
        </label>
        <Input
          id="name"
          autoComplete="name"
          placeholder="e.g. Rahim Ahmed"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
        <ErrorMessage id="name-error" message={errors.name?.message} />
      </div>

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
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        <ErrorMessage id="email-error" message={errors.email?.message} />
      </div>

      <div className="space-y-2">
        <label htmlFor="phone" className="text-sm font-medium text-foreground">
          Phone number
        </label>
        <Input
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : undefined}
          {...register("phone")}
        />
        <ErrorMessage id="phone-error" message={errors.phone?.message} />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          Password
        </label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error password-rules" : "password-rules"}
          {...register("password")}
        />
        {errors.password ? <ErrorMessage id="password-error" message={errors.password.message} /> : null}
        <ul id="password-rules" className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Password requirements">
          {passwordRules.map((rule) => (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 text-xs",
                rule.met ? "text-success" : "text-muted-foreground",
              )}
            >
              {rule.met ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Circle className="size-3.5" aria-hidden="true" />
              )}
              {rule.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground" htmlFor="district-trigger">
          District
        </label>
        <Controller
          control={control}
          name="district"
          render={({ field }) => (
            <SearchableSelect
              id="district-trigger"
              options={districtOptions}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Search all 64 districts"
              searchPlaceholder="Search district or division…"
              emptyMessage="No district matches that search"
              aria-label="District"
              aria-invalid={Boolean(errors.district)}
              aria-describedby={errors.district ? "district-error" : undefined}
            />
          )}
        />
        <ErrorMessage id="district-error" message={errors.district?.message} />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">Account type</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {accountTypes.map((type) => {
            const Icon = type.icon;
            const selected = role === type.value;
            return (
              <label
                key={type.value}
                className={cn(
                  "relative flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all focus-within:ring-2 focus-within:ring-ring",
                  selected
                    ? "border-primary bg-secondary/70 card-shadow"
                    : "border-input bg-background hover:border-primary/40",
                )}
              >
                <input type="radio" value={type.value} className="sr-only" {...register("role")} />
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{type.label}</span>
                  <span className="block text-xs text-muted-foreground">{type.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <AnimatePresence initial={false}>
        {role === "operator" ? (
          <motion.div
            key="farm-name"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-2 pt-1">
              <label htmlFor="farmName" className="text-sm font-medium text-foreground">
                Farm / group name
              </label>
              <Input
                id="farmName"
                placeholder="e.g. Barind Mango Growers"
                aria-invalid={Boolean(errors.farmName)}
                aria-describedby={errors.farmName ? "farmName-error" : undefined}
                {...register("farmName")}
              />
              <ErrorMessage id="farmName-error" message={errors.farmName?.message} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Creating your account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already growing with us?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
