"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PHOTO } from "@/constants/app";
import type { Crop } from "@/types/api";
import { cn } from "@/lib/utils";

export function CropCard({ crop, className }: { crop: Crop; className?: string }) {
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
        </div>
        <CardHeader className="gap-2 pb-3">
          <Badge variant="harvest" className="w-fit">
            {crop.category}
          </Badge>
          <CardTitle className="line-clamp-1">{crop.name}</CardTitle>
        </CardHeader>
        <CardContent className="mt-auto flex items-center gap-2 pt-0 text-sm text-muted-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
          {crop.season ?? "Season available"}
        </CardContent>
      </Card>
    </motion.div>
  );
}
