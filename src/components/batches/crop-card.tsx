"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PHOTO } from "@/constants/app";
import type { Crop } from "@/types/api";
import { cn } from "@/lib/utils";

export function CropCard({
  crop,
  href,
  className,
}: {
  crop: Crop;
  href?: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = crop.image && !imageFailed ? crop.image : PHOTO.about;

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn("h-full", className)}
    >
      <Card className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary">
          <Image
            src={imageSrc}
            alt={crop.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImageFailed(true)}
            className="object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-3 top-3">
            <Badge variant="harvest">{crop.category}</Badge>
          </div>
        </div>
        <CardHeader className="gap-2 pb-3">
          <CardTitle className="line-clamp-2">
            {href ? (
              <Link href={href} className="hover:text-primary">
                {crop.name}
              </Link>
            ) : (
              crop.name
            )}
          </CardTitle>
          {crop.description ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">{crop.description}</p>
          ) : null}
        </CardHeader>
        <CardContent className="mt-auto pb-3">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4" aria-hidden="true" />
            {crop.season ?? "Season available"}
          </p>
        </CardContent>
        {href ? (
          <CardFooter className="border-t pt-3">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Browse harvests
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </CardFooter>
        ) : null}
      </Card>
    </motion.div>
  );
}
