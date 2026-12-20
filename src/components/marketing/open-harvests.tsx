"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";

import { BatchCard } from "@/components/batches/batch-card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { Batch } from "@/types/api";

export function OpenHarvests({ batches }: { batches: Batch[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-20">
      <Container className="space-y-10">
        <SectionHeading
          eyebrow="Open harvests"
          title="Fresh from the field, ready to reserve"
          description="Real batches published by verified grower groups across Bangladesh."
          action={
            <Button asChild variant="outline">
              <Link href="/batches">See all harvests</Link>
            </Button>
          }
        />
        {batches.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            No open harvests are available right now. Please check back soon.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <motion.div
                key={batch._id}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.05, ease: "easeOut" }}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </motion.div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
