"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, MapPin, Sprout } from "lucide-react";

import { HarvestLandscape } from "@/components/auth/harvest-landscape";
import { Logo } from "@/components/layout/logo";


const trustSignals = [
  { icon: MapPin, label: "64 districts", detail: "served nationwide" },
  { icon: BadgeCheck, label: "Verified growers", detail: "admin-approved farms" },
  { icon: Sprout, label: "Fair harvests", detail: "reserved before picking" },
];

export function RegisterBrandPanel() {
  const reduceMotion = useReducedMotion();

  return (
    <aside className="relative hidden min-h-screen w-full flex-col justify-between overflow-hidden bg-forest-deep px-10 py-10 text-white lg:flex lg:w-[46%] lg:shrink-0 xl:px-14 xl:py-12">
      <HarvestLandscape />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/70 to-forest-deep/10" />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10"
      >
        <Logo className="[&_span:first-child]:bg-white [&_span:first-child]:text-forest-deep [&_span:last-child]:text-white" />
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut", delay: 0.08 }}
        className="relative z-10 max-w-lg"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-fresh/30 bg-fresh/10 px-3 py-1.5 text-xs font-medium text-fresh">
          <Sprout className="size-3.5" aria-hidden="true" />
          Rooted in Bangladesh
        </span>
        <h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight text-balance xl:text-5xl">
          From the field to your family,{" "}
          <span className="text-fresh">without the middlemen.</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-white/75">
          KrishiHaat connects verified grower groups with buyers across the country. Reserve a
          harvest while it is still growing, and let farmers plan with confidence.
        </p>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.16 }}
        className="relative z-10 grid grid-cols-1 gap-3 border-t border-white/15 pt-6 xl:grid-cols-3 xl:gap-4"
      >
        {trustSignals.map((signal) => {
          const Icon = signal.icon;
          return (
            <div key={signal.label} className="flex items-start gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-fresh/15 text-fresh">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{signal.label}</span>
                <span className="block text-xs text-white/60">{signal.detail}</span>
              </span>
            </div>
          );
        })}
      </motion.div>
    </aside>
  );
}
