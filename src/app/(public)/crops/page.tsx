import type { Metadata } from "next";
import { Suspense } from "react";

import { CropCard } from "@/components/batches/crop-card";
import { CropFilters } from "@/components/batches/crop-filters";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RetryError } from "@/components/shared/retry-error";
import { Skeleton } from "@/components/ui/skeleton";
import { CROP_CATEGORIES } from "@/constants/app";
import { getActiveCrops } from "@/services/batches";
import type { Crop } from "@/types/api";

export const metadata: Metadata = {
  title: "Crop catalogue",
  description: "Explore active Bangladeshi crops available for harvest pre-order on KrishiHaat.",
};

type Query = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function CropsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  const rawCategory = one(params.category);
  const category = CROP_CATEGORIES.includes(rawCategory as (typeof CROP_CATEGORIES)[number])
    ? (rawCategory as string)
    : undefined;

  let crops: Crop[] | null = null;
  try {
    crops = await getActiveCrops({ category });
  } catch {
    crops = null;
  }

  return (
    <section className="py-12 sm:py-16">
      <Container className="space-y-8">
        <PageHeader
          eyebrow="Crop catalogue"
          title="What grows across Bangladesh"
          description="Browse the active crop master list maintained by KrishiHaat admins. Open a crop to see every available harvest batch."
        />

        <Suspense fallback={<Skeleton className="h-9 w-72 rounded-lg" />}>
          <CropFilters />
        </Suspense>

        {!crops ? (
          <RetryError title="Couldn't load the crop catalogue" />
        ) : crops.length === 0 ? (
          <EmptyState
            title="No active crops in this category"
            description="Try another category — our admins are adding new crops every season."
          />
        ) : (
          <div className="space-y-4">
            <p className="type-caption text-muted-foreground">
              {crops.length} {crops.length === 1 ? "crop" : "crops"} available
              {category ? ` in ${category}` : ""}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {crops.map((crop) => (
                <CropCard
                  key={crop._id}
                  crop={crop}
                  href={`/batches?search=${encodeURIComponent(crop.name)}`}
                />
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
