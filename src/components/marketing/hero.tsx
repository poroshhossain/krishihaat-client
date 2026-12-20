"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PHOTO } from "@/constants/app";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-b from-secondary/40 to-background">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-8 lg:py-24">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-2xl space-y-7"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-3 py-1.5 type-caption uppercase tracking-wider text-primary">
            <Sprout className="size-3.5" aria-hidden="true" />
            Farm-to-buyer, before the harvest
          </span>
          <h1 className="type-hero text-foreground text-balance">
            Pre-order This Season&apos;s Harvest, Straight From the Farmer
          </h1>
          <p className="max-w-xl type-body text-muted-foreground">
            Discover fresh seasonal produce, connect directly with trusted farmers, and reserve
            your harvest before it reaches the market.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/batches">
                Browse Harvests
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">Sell Your Harvest</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97, x: 24 }}
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="relative"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary shadow-raised sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src={PHOTO.hero}
              alt="Golden hour over a lush Bangladeshi harvest field"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/45 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 mx-auto max-w-xs rounded-xl border bg-card/95 p-4 backdrop-blur sm:left-6 sm:right-auto sm:mx-0 card-shadow">
            <p className="type-caption uppercase tracking-wide text-muted-foreground">Direct from the field</p>
            <p className="mt-1 type-h3">64 districts. One honest marketplace.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
