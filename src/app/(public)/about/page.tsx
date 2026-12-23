import type { Metadata } from "next";
import { BadgeCheck, HeartHandshake, Leaf, ShieldCheck, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/shared/container";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { PHOTO } from "@/constants/app";

export const metadata: Metadata = {
  title: "About",
  description: "KrishiHaat is Bangladesh's farm-to-buyer pre-order marketplace.",
};

export default function AboutPage() {
  return (
    <div className="space-y-4">
      <section className="py-14 sm:py-20">
        <Container className="space-y-10">
          <PageHeader
            eyebrow="About KrishiHaat"
            title="A fairer route from field to family"
            description="KrishiHaat is a farm-to-buyer marketplace for Bangladesh. We let verified grower groups publish upcoming harvests so buyers can reserve fresh produce before it reaches the market."
          />
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-secondary shadow-raised">
            <Image src={PHOTO.about} alt="Green agricultural fields in Bangladesh" fill priority sizes="100vw" className="object-cover" />
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4">
            <SectionHeading eyebrow="Our story" title="Rooted in the harvest calendar" />
            <p className="type-body text-muted-foreground">
              Produce is at its best close to harvest. Yet farmers often commit to a price before they know demand, while buyers meet the marketplace weeks after picking. KrishiHaat brings both sides together earlier.
            </p>
            <p className="type-body text-muted-foreground">
              Grower groups publish an upcoming batch with its real harvest date, district and available quantity. Buyers reserve the kilos they need. The backend calculates every total and guards stock, so both sides can trust the numbers.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Leaf, title: "Mission", text: "Make seasonal, local produce easy to reserve directly from growers." },
              { icon: Sprout, title: "Vision", text: "A transparent marketplace where fresh food and fair planning go together." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title}>
                  <CardContent className="space-y-3 pt-6">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    <CardTitle className="type-h3">{item.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-secondary/35 py-14 sm:py-20">
        <Container className="space-y-10">
          <SectionHeading eyebrow="How it works" title="Simple, transparent pre-orders" align="center" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Choose a harvest", "Browse open batches from verified growers."],
              ["Reserve in kg", "Pick the quantity you need before harvest."],
              ["Pay securely", "Stripe Checkout handles the payment."],
              ["Receive after harvest", "Orders move once the crop is ready."],
            ].map(([title, text], index) => (
              <Card key={title}>
                <CardContent className="space-y-2 pt-6">
                  <p className="type-caption text-primary">Step {index + 1}</p>
                  <CardTitle className="type-h3">{title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-2">
          {[
            { icon: HeartHandshake, title: "For buyers", items: ["Reserve before the market", "See farm, district and harvest date", "Transparent server-calculated totals"] },
            { icon: Sprout, title: "For farmers", items: ["Publish real upcoming harvests", "Plan with early buyer commitment", "Verified grower profiles build trust"] },
          ].map((group) => {
            const Icon = group.icon;
            return (
              <Card key={group.title}>
                <CardContent className="space-y-4 pt-6">
                  <Icon className="size-6 text-primary" aria-hidden="true" />
                  <CardTitle className="type-h2">{group.title}</CardTitle>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <BadgeCheck className="size-4 shrink-0 text-accent" aria-hidden="true" /> {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </Container>
      </section>

      <section className="bg-secondary/35 py-14 sm:py-20">
        <Container className="space-y-8">
          <SectionHeading eyebrow="Trust & transparency" title="Numbers you can rely on" align="center" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, text: "Role and verification are enforced by the server on every request." },
              { icon: BadgeCheck, text: "Operator accounts are reviewed before batches can be published." },
              { icon: Leaf, text: "Stock and totals are never calculated in the browser." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.text}>
                  <CardContent className="flex items-start gap-3 pt-6">
                    <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-forest-deep p-8 text-white sm:p-12">
          <div className="space-y-2">
            <h2 className="type-h2">Join the harvest</h2>
            <p className="type-body text-white/75">Buy fresh or publish your farm&apos;s next harvest.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="accent" size="lg"><Link href="/register">Get started</Link></Button>
            <Button asChild variant="outline" size="lg" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"><Link href="/batches">Browse harvests</Link></Button>
          </div>
        </Container>
      </section>
    </div>
  );
}
