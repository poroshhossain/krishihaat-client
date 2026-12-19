"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { ErrorMessage } from "@/components/shared/error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { VERIFICATION_MESSAGE } from "@/constants/app";
import { BD_DISTRICTS, BD_DIVISIONS } from "@/constants/districts";
import { getBackendToken } from "@/lib/auth-utils";
import { ApiRequestError, apiRequest } from "@/services/api";
import type { Batch, Crop } from "@/types/api";

const districtOptions = BD_DIVISIONS.flatMap((division) =>
  division.districts.map((district) => ({ value: district, label: district, group: division.name })),
);

const addBatchSchema = z.object({
  cropId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Select a crop"),
  title: z.string().min(3, "Give your batch a clear title"),
  description: z.string().min(10, "Describe the harvest in at least 10 characters"),
  image: z.url("Enter a valid image URL"),
  district: z.enum(BD_DISTRICTS, "Select a district"),
  harvestDate: z
    .string()
    .min(1, "Choose a harvest date")
    .refine((value) => new Date(value).getTime() > Date.now(), "Harvest date must be in the future"),
  totalKg: z.number().positive("Total quantity must be positive"),
  pricePerKg: z.number().positive("Price per kg must be positive"),
  minOrderKg: z.number().positive("Minimum order must be positive"),
  deliveryCharge: z.number().nonnegative(),
});

type AddBatchValues = z.infer<typeof addBatchSchema>;

export function AddBatchForm() {
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [cropsError, setCropsError] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddBatchValues>({
    resolver: zodResolver(addBatchSchema),
    mode: "onChange",
    defaultValues: { deliveryCharge: 0 },
  });

  useEffect(() => {
    let active = true;
    apiRequest<Crop[]>("/crops")
      .then((data) => {
        if (active) setCrops(data);
      })
      .catch(() => {
        if (active) setCropsError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (values: AddBatchValues) => {
    if (isSubmitting) return;
    try {
      const token = await getBackendToken();
      await apiRequest<Batch>("/batches", { method: "POST", body: values, token: token ?? undefined });
      toast.success("Your batch is live");
      router.push("/dashboard/operator");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === "FORBIDDEN") {
        toast.error(VERIFICATION_MESSAGE);
        return;
      }
      toast.error(error instanceof ApiRequestError ? error.message : "Could not publish the batch");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="cropId" className="text-sm font-medium">
            Crop
          </label>
          <select
            id="cropId"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-invalid={Boolean(errors.cropId)}
            {...register("cropId")}
          >
            <option value="">Select a crop</option>
            {crops.map((crop) => (
              <option key={crop._id} value={crop._id}>
                {crop.name}
              </option>
            ))}
          </select>
          <ErrorMessage message={cropsError ? "Could not load crops. Please refresh." : errors.cropId?.message} />
        </div>

        <div className="space-y-2">
          <label htmlFor="district" className="text-sm font-medium">
            District
          </label>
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
        <label htmlFor="title" className="text-sm font-medium">
          Batch title
        </label>
        <Input id="title" placeholder="e.g. Barind mango — early harvest" {...register("title")} />
        <ErrorMessage message={errors.title?.message} />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Tell buyers what makes this harvest special"
          {...register("description")}
        />
        <ErrorMessage message={errors.description?.message} />
      </div>

      <div className="space-y-2">
        <label htmlFor="image" className="text-sm font-medium">
          Image URL
        </label>
        <Input id="image" type="url" placeholder="https://…" {...register("image")} />
        <ErrorMessage message={errors.image?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="harvestDate" className="text-sm font-medium">
            Harvest date
          </label>
          <Input id="harvestDate" type="date" {...register("harvestDate")} />
          <ErrorMessage message={errors.harvestDate?.message} />
        </div>
        <div className="space-y-2">
          <label htmlFor="totalKg" className="text-sm font-medium">
            Total quantity (kg)
          </label>
          <Input id="totalKg" type="number" min="1" step="0.01" {...register("totalKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.totalKg?.message} />
        </div>
        <div className="space-y-2">
          <label htmlFor="pricePerKg" className="text-sm font-medium">
            Price per kg (BDT)
          </label>
          <Input id="pricePerKg" type="number" min="1" step="0.01" {...register("pricePerKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.pricePerKg?.message} />
        </div>
        <div className="space-y-2">
          <label htmlFor="minOrderKg" className="text-sm font-medium">
            Minimum order (kg)
          </label>
          <Input id="minOrderKg" type="number" min="1" step="0.01" {...register("minOrderKg", { valueAsNumber: true })} />
          <ErrorMessage message={errors.minOrderKg?.message} />
        </div>
        <div className="space-y-2">
          <label htmlFor="deliveryCharge" className="text-sm font-medium">
            Delivery charge (BDT)
          </label>
          <Input id="deliveryCharge" type="number" min="0" step="0.01" {...register("deliveryCharge", { valueAsNumber: true })} />
          <ErrorMessage message={errors.deliveryCharge?.message} />
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Publishing…" : "Publish batch"}
      </Button>
    </form>
  );
}
