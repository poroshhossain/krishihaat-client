import Link from "next/link";

import { CropCard } from "@/components/batches/crop-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { Crop } from "@/types/api";

export function CropsInSeason({ crops }: { crops: Crop[] }) {
  return (
    <section className="bg-secondary/35 py-16 sm:py-20">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Crops in season"
          title="What's growing right now"
          description="The crops growers are harvesting this season, straight from the backend catalogue."
          action={
            <Button asChild variant="outline">
              <Link href="/crops">All crops</Link>
            </Button>
          }
        />
        {crops.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            The crop catalogue is being updated.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {crops.slice(0, 4).map((crop) => (
              <CropCard key={crop._id} crop={crop} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
