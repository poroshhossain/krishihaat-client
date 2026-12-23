"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  BadgeCheck,
  HeartHandshake,
  Leaf,
  MessageCircleHeart,
  ShieldCheck,
  Sprout,
  Sun,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { PHOTO } from "@/constants/app";

const benefits = [
  { icon: BadgeCheck, title: "Verified grower groups", text: "Every operator is reviewed by an admin before publishing a harvest." },
  { icon: Leaf, title: "Seasonal, local produce", text: "Reserve crops growing near you, aligned with the real harvest calendar." },
  { icon: ShieldCheck, title: "Server-checked pricing", text: "Totals and stock are calculated by the backend, never by the browser." },
  { icon: HeartHandshake, title: "Fairer relationships", text: "Buyers commit early; farmers can plan with confidence." },
];

export function WhyChoose() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="bg-secondary/35 py-16 sm:py-20">
      <Container className="space-y-10">
        <SectionHeading eyebrow="Why KrishiHaat" title="Built for fresh, honest trade" align="center" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                className="rounded-xl border bg-card p-5 card-shadow"
              >
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-4 type-h3">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function TrustedFarmers() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-secondary shadow-raised">
          <Image src={PHOTO.farmers} alt="A farmer tending crops in the field" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="space-y-5">
          <SectionHeading eyebrow="Trusted farmers" title="Real growers, real harvests, verified" description="Operator accounts are reviewed before they can publish. Buyers can see the farm name and district on every batch." />
          <ul className="space-y-3 text-sm text-muted-foreground">
            {["Admin-reviewed operator accounts", "Farm and district shown on every listing", "Verified status required before publishing batches"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

export function Freshness() {
  return (
    <section className="bg-secondary/35 py-16 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-5">
          <SectionHeading eyebrow="Freshness" title="Picked at the right moment" description="Pre-orders close around the harvest date so produce moves from field to buyer with less waiting." />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Sun, title: "Harvest-timed", text: "Orders follow the announced harvest date." },
              { icon: Sprout, title: "Field-direct", text: "No anonymous middlemen in the listing." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border bg-card p-4 card-shadow">
                  <Icon className="size-5 text-accent" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-secondary shadow-raised">
          <Image src={PHOTO.freshness} alt="Fresh crops growing in sunlit rows" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
      </Container>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="space-y-8">
        <SectionHeading eyebrow="Customer testimonials" title="Stories from the marketplace" align="center" description="We only publish verified feedback from real accounts. No reviews have been collected yet." />
        <EmptyState
          icon={MessageCircleHeart}
          title="No verified testimonials yet"
          description="Once buyers and growers share their experiences, their stories will appear here."
        />
      </Container>
    </section>
  );
}

export function FinalCta() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="pb-20">
      <Container>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-2xl bg-forest-deep px-6 py-12 text-white sm:px-12 sm:py-16"
        >
          <div className="relative z-10 max-w-2xl space-y-5">
            <h2 className="type-h2 text-balance">Ready to reserve the season&apos;s harvest?</h2>
            <p className="type-body text-white/75">Join buyers and verified growers building a fresher, fairer marketplace across Bangladesh.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/register">Create your account</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full bg-fresh/10 blur-3xl" />
        </motion.div>
      </Container>
    </section>
  );
}
