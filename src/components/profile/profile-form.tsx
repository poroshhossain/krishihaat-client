"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, useForm, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { BD_DISTRICTS, BD_DIVISIONS } from "@/constants/districts";
import { useAuthorization } from "@/hooks/use-authorization";
import { useSession } from "@/hooks/use-session";
import { getBackendToken } from "@/lib/auth-utils";
import { ROLE_LABEL } from "@/lib/navigation";
import { ApiRequestError, apiRequest } from "@/services/api";

const districtOptions = BD_DIVISIONS.flatMap((division) =>
  division.districts.map((district) => ({ value: district, label: district, group: division.name })),
);

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(100),
  image: z.url("Enter a valid image URL").or(z.literal("")),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
  district: z.enum(BD_DISTRICTS),
  address: z.string().trim().max(300),
  farmName: z.string().trim().max(150),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function ProfileForm() {
  const { user } = useAuthorization();
  const { refetch } = useSession();
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onChange",
    defaultValues: {
      name: user?.name ?? "",
      image: user?.image ?? "",
      phone: user?.phone ?? "",
      district: (user?.district as z.infer<typeof profileSchema>["district"]) ?? "Dhaka",
      address: user?.address ?? "",
      farmName: user?.farmName ?? "",
    },
  });

  // Session data arrives after the first render; rehydrate the form when it does.
  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name,
      image: user.image ?? "",
      phone: user.phone ?? "",
      district: (user.district as z.infer<typeof profileSchema>["district"]) ?? "Dhaka",
      address: user.address ?? "",
      farmName: user.farmName ?? "",
    });
  }, [user, reset]);

  const onSubmit = async (values: ProfileValues) => {
    try {
      const token = await getBackendToken();
      await apiRequest("/users/me", {
        method: "PATCH",
        token: token ?? undefined,
        body: {
          name: values.name,
          ...(values.image ? { image: values.image } : {}),
          phone: values.phone,
          district: values.district,
          address: values.address,
          ...(user?.role === "operator" ? { farmName: values.farmName } : {}),
        },
      });
      // Refresh the Better Auth session so navbar, topbar and this page update immediately.
      // Bypass the signed cookie cache so the new name/photo are read from the server.
      await refetch({ query: { disableCookieCache: true } });
      // Dashboard layout receives the user from the server; refresh it too.
      router.refresh();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not update your profile");
    }
  };

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
          <Avatar className="size-20">
            {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
            <AvatarFallback className="bg-primary text-primary-foreground text-lg">
              {user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="type-h3">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant="soft">{ROLE_LABEL[user.role]}</Badge>
              {user.role === "operator" ? (
                <Badge variant={user.isVerified ? "success" : "warning"}>
                  {user.isVerified ? "Verified grower" : "Verification pending"}
                </Badge>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register("name")} />
          {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Profile photo URL</Label>
          <Input id="image" type="url" placeholder="https://…" aria-invalid={Boolean(errors.image)} {...register("image")} />
          {errors.image ? <p className="text-sm text-destructive">{errors.image.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
          {errors.phone ? <p className="text-sm text-destructive">{errors.phone.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">District</Label>
          <ControllerField control={control} error={errors.district?.message} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address">Address</Label>
          <Textarea id="address" rows={3} placeholder="Village, road, post office" aria-invalid={Boolean(errors.address)} {...register("address")} />
          {errors.address ? <p className="text-sm text-destructive">{errors.address.message}</p> : null}
        </div>
        {user.role === "operator" ? (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="farmName">Farm / group name</Label>
            <Input id="farmName" placeholder="e.g. Barind Mango Growers" aria-invalid={Boolean(errors.farmName)} {...register("farmName")} />
            {errors.farmName ? <p className="text-sm text-destructive">{errors.farmName.message}</p> : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-secondary/40 p-4">
          <p className="type-caption text-muted-foreground">Email (read-only)</p>
          <p className="truncate text-sm font-medium">{user.email}</p>
        </div>
        <div className="rounded-lg border bg-secondary/40 p-4">
          <p className="type-caption text-muted-foreground">Role (read-only)</p>
          <p className="text-sm font-medium">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} disabled={!isDirty}>
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}

function ControllerField({ control, error }: { control: Control<ProfileValues>; error?: string }) {
  return (
    <>
      <Controller
        control={control}
        name="district"
        render={({ field }) => (
          <SearchableSelect
            id="district"
            options={districtOptions}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            placeholder="Select your district"
            aria-label="District"
            aria-invalid={Boolean(error)}
          />
        )}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </>
  );
}
