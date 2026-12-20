"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, CreditCard, Sprout, Truck } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";

const steps = [
  { icon: Sprout, title: "Choose a Harvest", text: "Browse open batches published by verified grower groups." },
  { icon: BadgeCheck, title: "Pre-order in kg", text: "Reserve the quantity you need before the crop is picked." },
  { icon: CreditCard, title: "Pay Securely", text: "Complete payment through Stripe Checkout with server-checked totals." },
  { icon: Truck, title: "Get It Delivered After Harvest", text: "Your order is dispatched once the harvest is ready." },
];

export function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-20">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="How it works"
          title="Four steps from field to your door"
          description="A simple, transparent pre-order flow built around the harvest calendar."
          align="center"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
                className="relative rounded-xl border bg-card p-5 card-shadow"
              >
                <span className="absolute right-4 top-4 text-4xl font-bold text-muted/60">
                  0{index + 1}
                </span>
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 type-h3">{step.title}</h3>
                <p className="mt-2 type-body text-sm text-muted-foreground">{step.text}</p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
