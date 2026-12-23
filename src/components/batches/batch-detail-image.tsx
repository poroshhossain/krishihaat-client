"use client";

import { Sprout } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { PHOTO } from "@/constants/app";

export function BatchDetailImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const imageSrc = src && !failed ? src : PHOTO.farmers;

  return (
    <>
      <Image
        src={imageSrc}
        alt={alt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 55vw"
        onError={() => setFailed(true)}
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent" />
      <Sprout className="absolute bottom-4 right-4 size-5 text-white/80" aria-hidden="true" />
    </>
  );
}
