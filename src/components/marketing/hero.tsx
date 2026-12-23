"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BadgeCheck, Leaf, ShieldCheck, Sparkles, Sprout, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { PHOTO } from "@/constants/app";

const TRUST_POINTS = [
  { icon: ShieldCheck, value: "64 districts", label: "Nationwide harvests" },
  { icon: BadgeCheck, value: "Verified farms", label: "Admin-approved growers" },
  { icon: Wallet, value: "BDT pricing", label: "Set before you order" },
];

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b bg-background">
      {/* Ambient depth: soft glows + subtle dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-32 size-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 right-0 size-[480px] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <Container className="relative py-12 sm:py-18 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="space-y-7"
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-soft">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/50" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Bangladesh&apos;s harvest pre-order marketplace
            </span>

            <h1 className="type-hero text-foreground text-balance">
              Pre-order this season&apos;s harvest,{" "}
              <span className="text-primary">straight from the farmer</span>
            </h1>

            <p className="max-w-xl type-body text-muted-foreground">
              Skip the middlemen. Reserve kilograms from verified grower groups before the crop is
              picked — transparent BDT prices, traceable farms, and delivery after harvest.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="shadow-md">
                <Link href="/batches">
                  Browse Harvests
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/register">
                  <Sprout aria-hidden="true" />
                  Sell Your Harvest
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t pt-6 sm:gap-6">
              {TRUST_POINTS.map(({ icon: Icon, value, label }) => (
                <div key={value} className="flex items-start gap-2">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground sm:text-sm">{value}</p>
                    <p className="text-[11px] leading-tight text-muted-foreground sm:text-xs">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, x: 24 }}
            animate={reduceMotion ? undefined : { opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border bg-secondary shadow-raised sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src={PHOTO.hero}
                alt="Golden hour over a lush Bangladeshi harvest field"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/65 via-forest-deep/5 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-xl border border-white/20 bg-background/90 p-3.5 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Leaf className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Rooted in Bangladesh</p>
                  <p className="truncate text-xs text-muted-foreground">
                    64 districts · one honest marketplace
                  </p>
                </div>
              </div>
            </div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -10 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="absolute -right-3 top-5 hidden items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 shadow-raised sm:flex lg:-right-5"
            >
              <BadgeCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold">Admin-verified growers</p>
                <p className="text-[11px] text-muted-foreground">Before any batch goes live</p>
              </div>
            </motion.div>

            <Link
              href="/ai-assistant"
              className="absolute -left-3 bottom-24 hidden items-center gap-2 rounded-full border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-raised transition-transform hover:-translate-y-0.5 sm:inline-flex lg:-left-6"
            >
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              Ask AI Harvest Assistant
              <ArrowRight className="size-3.5 text-primary" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
