"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { BD_DIVISIONS } from "@/constants/districts";
import { useAuthorization } from "@/hooks/use-authorization";
import { formatBDT } from "@/lib/format";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Batch, CheckoutSession, Order } from "@/types/api";

const districtOptions = BD_DIVISIONS.flatMap((division) =>
  division.districts.map((district) => ({ value: district, label: district, group: division.name })),
);

function schemaFor(batch: Batch) {
  return z.object({
    phone: z.string().min(7, "Enter a valid phone number"),
    district: z.string().min(1, "Select a delivery district"),
    address: z.string().min(5, "Enter a delivery address"),
    quantityKg: z
      .number({ error: "Enter a whole number of kilograms" })
      .int("Quantity must be a whole number")
      .min(batch.minOrderKg, `Minimum order is ${batch.minOrderKg} kg`)
      .max(batch.availableKg, `Only ${batch.availableKg} kg are available`),
  });
}

type FormValues = {
  phone: string;
  district: string;
  address: string;
  quantityKg: number;
};

export function PreOrderForm({ batch }: { batch: Batch }) {
  const { user } = useAuthorization();
  const schema = schemaFor(batch);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: { phone: "", district: "", address: "", quantityKg: batch.minOrderKg },
  });

  const quantity = useWatch({ control, name: "quantityKg" }) || 0;
  const subtotal = Math.round(quantity * batch.pricePerKg * 100) / 100;
  const total = Math.round((subtotal + batch.deliveryCharge) * 100) / 100;

  const onSubmit = async (values: FormValues) => {
    if (isSubmitting) return;
    try {
      const token = await getBackendToken();
      const order = await apiRequest<Order>("/orders", {
        method: "POST",
        token: token ?? undefined,
        body: {
          batchId: batch._id,
          quantityKg: values.quantityKg,
          buyerPhone: values.phone,
          deliveryDistrict: values.district,
          deliveryAddress: values.address,
        },
      });
      const checkout = await apiRequest<CheckoutSession>("/payments/checkout-session", {
        method: "POST",
        token: token ?? undefined,
        body: { orderId: order._id },
      });
      toast.success("Order created. Redirecting to secure Stripe Checkout…");
      window.location.assign(checkout.checkoutUrl);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : "Could not place your order");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="rounded-xl border bg-secondary/40 p-4">
        <p className="type-caption uppercase tracking-wide text-muted-foreground">Buyer details</p>
        <p className="mt-1 text-sm font-medium">{user?.name ?? "Loading…"}</p>
        <p className="text-sm text-muted-foreground">{user?.email ?? ""}</p>
        <p className="mt-2 text-xs text-muted-foreground">Your name and email are taken from your session and cannot be changed here.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
          <ErrorMessage message={errors.phone?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">Delivery district</Label>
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
                aria-label="Delivery district"
                aria-invalid={Boolean(errors.district)}
              />
            )}
          />
          <ErrorMessage message={errors.district?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Delivery address</Label>
        <Textarea id="address" rows={3} placeholder="Village, road, post office" aria-invalid={Boolean(errors.address)} {...register("address")} />
        <ErrorMessage message={errors.address?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantityKg">Quantity (kg)</Label>
        <Input
          id="quantityKg"
          type="number"
          step="1"
          min={batch.minOrderKg}
          max={batch.availableKg}
          aria-invalid={Boolean(errors.quantityKg)}
          {...register("quantityKg", { valueAsNumber: true })}
        />
        <p className="type-caption text-muted-foreground">
          Minimum {batch.minOrderKg} kg · {batch.availableKg} kg available
        </p>
        <ErrorMessage message={errors.quantityKg?.message} />
      </div>

      <div className="space-y-2 rounded-xl border bg-card p-4 card-shadow">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium tabular-nums">{formatBDT(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Delivery charge</span>
          <span className="font-medium tabular-nums">{formatBDT(batch.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Total</span>
          <span className="tabular-nums text-primary">{formatBDT(total)}</span>
        </div>
        <p className="type-caption text-muted-foreground">Recalculated instantly as quantity changes. The server confirms the final amount.</p>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Creating your order…" : "Continue to secure payment"}
      </Button>
    </form>
  );
}
