"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, MapPin, Scale, Sprout } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PHOTO } from "@/constants/app";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch } from "@/types/api";
import { cn } from "@/lib/utils";

export function BatchCard({ batch, className }: { batch: Batch; className?: string }) {
  const reduceMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = batch.image && !imageFailed ? batch.image : PHOTO.farmers;

  return (
    <motion.div
      data-testid="batch-card"
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      <Card className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
          <Image
            src={imageSrc}
            alt={batch.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageFailed(true)}
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {batch.availableKg <= 0 ? (
              <Badge variant="destructive">Sold out</Badge>
            ) : (
              <StatusBadge status={batch.status} />
            )}
          </div>
        </div>
        <CardHeader className="gap-2 pb-3">
          <Badge variant="harvest" className="w-fit">
            {batch.category}
          </Badge>
          <CardTitle className="line-clamp-2">
            <Link href={`/batches/${batch._id}`} className="hover:text-primary">
              {batch.title}
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-2 pb-4 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <Sprout className="size-4" aria-hidden="true" /> {batch.cropName}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="size-4" aria-hidden="true" /> {batch.district} · {batch.farmName}
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4" aria-hidden="true" /> Harvest{" "}
            {formatDate(batch.harvestDate)}
          </p>
          <p className="flex items-center gap-2">
            <Scale className="size-4" aria-hidden="true" /> {batch.availableKg} kg available
          </p>
        </CardContent>
        <CardFooter className="mt-auto items-center justify-between border-t pt-4">
          <div>
            <p className="text-lg font-semibold text-primary">{formatBDT(batch.pricePerKg)}</p>
            <p className="text-xs text-muted-foreground">per kg</p>
          </div>
          {batch.availableKg <= 0 ? (
            <Button type="button" size="sm" disabled>
              Sold out
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href={`/batches/${batch._id}`}>View Details</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}
