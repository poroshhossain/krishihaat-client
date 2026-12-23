"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { BD_DIVISIONS } from "@/constants/districts";
import { useAuthorization } from "@/hooks/use-authorization";
import { apiRequest } from "@/services/api";
import type { Batch, Crop } from "@/types/api";

const districtOptions = BD_DIVISIONS.flatMap((division) =>
  division.districts.map((district) => ({ value: district, label: district, group: division.name })),
);

export const batchFormSchema = z.object({
  cropId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Select a crop"),
  title: z.string().min(3, "Give your batch a clear title").max(200),
  description: z.string().min(10, "Describe the harvest in at least 10 characters"),
  image: z.url("Enter a valid image URL"),
  district: z.string().min(1, "Select a district"),
  harvestDate: z
    .string()
    .min(1, "Choose a harvest date")
    .refine((value) => new Date(value).getTime() > Date.now(), "Harvest date must be in the future"),
  totalKg: z.number().positive("Total quantity must be positive"),
  pricePerKg: z.number().positive("Price per kg must be positive"),
  minOrderKg: z.number().positive("Minimum order must be positive"),
  deliveryCharge: z.number().nonnegative("Delivery charge cannot be negative"),
});

export type BatchFormValues = z.infer<typeof batchFormSchema>;

export function BatchForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Batch;
  submitLabel: string;
  onSubmit: (values: BatchFormValues) => Promise<void>;
}) {
  const { user } = useAuthorization();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropsError, setCropsError] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BatchFormValues>({
    resolver: zodResolver(batchFormSchema),
    mode: "onChange",
    defaultValues: {
      cropId: typeof initial?.cropId === "string" ? initial.cropId : "",
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      image: initial?.image ?? "",
      district: initial?.district ?? "",
      harvestDate: initial ? new Date(initial.harvestDate).toISOString().slice(0, 10) : "",
      totalKg: initial?.totalKg ?? 0,
      pricePerKg: initial?.pricePerKg ?? 0,
      minOrderKg: initial?.minOrderKg ?? 0,
      deliveryCharge: initial?.deliveryCharge ?? 0,
    },
  });

  useEffect(() => {
    let active = true;
    apiRequest<Crop[]>("/crops")
      .then((data) => { if (active) setCrops(data); })
      .catch(() => { if (active) setCropsError(true); });
    return () => { active = false; };
  }, []);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="rounded-xl border bg-secondary/40 p-4">
        <p className="type-caption uppercase tracking-wide text-muted-foreground">Grower account</p>
        <p className="mt-1 text-sm font-medium">{user?.name ?? "Loading…"}</p>
        <p className="text-sm text-muted-foreground">{user?.email ?? ""}</p>
        <p className="text-sm text-muted-foreground">{user?.farmName ?? "Farm name not set"}</p>
        <p className="mt-2 text-xs text-muted-foreground">These details come from your session and are read-only.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cropId">Crop</Label>
          <select
            id="cropId"
            className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-invalid={Boolean(errors.cropId)}
            {...register("cropId")}
          >
            <option value="">Select a crop</option>
            {crops.map((crop) => <option key={crop._id} value={crop._id}>{crop.name}</option>)}
          </select>
          <ErrorMessage message={cropsError ? "Could not load crops. Please refresh." : errors.cropId?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">District</Label>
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
                placeholder="Search all 64 districts"
                searchPlaceholder="Search district or division…"
                aria-label="District"
                aria-invalid={Boolean(errors.district)}
                aria-describedby={errors.district ? "batch-district-error" : undefined}
              />
            )}
          />
          <ErrorMessage id="batch-district-error" message={errors.district?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Batch title</Label>
        <Input id="title" placeholder="e.g. Barind mango — early harvest" aria-invalid={Boolean(errors.title)} {...register("title")} />
        <ErrorMessage message={errors.title?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={3} placeholder="Tell buyers what makes this harvest special" aria-invalid={Boolean(errors.description)} {...register("description")} />
        <ErrorMessage message={errors.description?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="image">Image URL</Label>
        <Input id="image" type="url" placeholder="https://…" aria-invalid={Boolean(errors.image)} {...register("image")} />
        <ErrorMessage message={errors.image?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="harvestDate">Harvest date</Label>
          <Input id="harvestDate" type="date" aria-invalid={Boolean(errors.harvestDate)} {...register("harvestDate")} />
          <ErrorMessage message={errors.harvestDate?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="totalKg">Total quantity (kg)</Label>
          <Input id="totalKg" type="number" min="1" step="1" aria-invalid={Boolean(errors.totalKg)} {...register("totalKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.totalKg?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pricePerKg">Price per kg (BDT)</Label>
          <Input id="pricePerKg" type="number" min="1" step="0.01" aria-invalid={Boolean(errors.pricePerKg)} {...register("pricePerKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.pricePerKg?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
          <Input id="minOrderKg" type="number" min="1" step="1" aria-invalid={Boolean(errors.minOrderKg)} {...register("minOrderKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.minOrderKg?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="deliveryCharge">Delivery charge (BDT)</Label>
          <Input id="deliveryCharge" type="number" min="0" step="0.01" aria-invalid={Boolean(errors.deliveryCharge)} {...register("deliveryCharge", { valueAsNumber: true })} />
          <ErrorMessage message={errors.deliveryCharge?.message} />
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
