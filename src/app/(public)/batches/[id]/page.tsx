import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, MapPin, PackageCheck, Scale, Sprout, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BatchDetailImage } from "@/components/batches/batch-detail-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { StatusBadge } from "@/components/shared/status-badge";
import { RetryError } from "@/components/shared/retry-error";
import { APP_NAME } from "@/constants/app";
import { dashboardHome } from "@/lib/navigation";
import { getServerSession } from "@/lib/server-auth";
import { formatBDT, formatDate } from "@/lib/format";
import { ApiRequestError } from "@/services/api";
import { getBatchById } from "@/services/batches";


type BatchDetailProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: BatchDetailProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const batch = await getBatchById(id);
    return { title: batch.title, description: batch.description?.slice(0, 160) };
  } catch {
    return { title: "Harvest batch" };
  }
}

export default async function BatchDetailPage({ params }: BatchDetailProps) {
  const { id } = await params;

  let batch;
  let missing = false;
  let failed = false;
  try {
    batch = await getBatchById(id);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) missing = true;
    else failed = true;
  }

  if (missing) notFound();
  if (failed || !batch) {
    return (
      <section className="py-16">
        <Container>
          <RetryError title="Couldn't load this harvest" message="The marketplace may be unavailable. Please try again." />
        </Container>
      </section>
    );
  }

  const user = await getServerSession();
  const preorderPath = `/batches/${id}/preorder`;
  const ctaHref = user
    ? user.role === "user"
      ? preorderPath
      : dashboardHome(user.role)
    : `/login?redirect=${encodeURIComponent(preorderPath)}`;
  const soldOut = batch.availableKg <= 0;
  const availablePercent = batch.totalKg > 0
    ? Math.min(100, Math.max(0, Math.round((batch.availableKg / batch.totalKg) * 100)))
    : 0;

  const facts = [
    { icon: Sprout, label: "Crop", value: batch.cropName },
    { icon: CalendarDays, label: "Harvest date", value: formatDate(batch.harvestDate) },
    { icon: MapPin, label: "District", value: batch.district },
    { icon: Scale, label: "Minimum order", value: `${batch.minOrderKg} kg` },
    { icon: PackageCheck, label: "Delivery charge", value: formatBDT(batch.deliveryCharge) },
    { icon: Store, label: "Farm", value: batch.farmName },
  ];

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link href="/batches">
            <ArrowLeft aria-hidden="true" /> All harvests
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary shadow-raised">
              <BatchDetailImage src={batch.image} alt={batch.title} />
              <div className="absolute left-4 top-4 flex gap-2">
                {soldOut ? <Badge variant="destructive">Sold out</Badge> : <StatusBadge status={batch.status} />}
                <Badge variant="harvest">{batch.category}</Badge>
              </div>
            </div>
            <p className="type-caption text-muted-foreground">
              {APP_NAME} · Harvested by {batch.farmName}
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <Badge variant="soft" className="w-fit">{batch.cropName}</Badge>
              <h1 className="type-h1 text-balance">{batch.title}</h1>
              {batch.description ? (
                <p className="type-body text-muted-foreground">{batch.description}</p>
              ) : null}
            </div>

            <Card>
              <CardContent className="space-y-5 pt-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="type-caption uppercase tracking-wide text-muted-foreground">Price per kg</p>
                    <p className="type-h2 text-primary">{formatBDT(batch.pricePerKg)}</p>
                  </div>
                  <p className="text-right text-sm text-muted-foreground">
                    {batch.availableKg} of {batch.totalKg} kg available
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${availablePercent}%` }}
                      role="progressbar"
                      aria-valuenow={batch.availableKg}
                      aria-valuemin={0}
                      aria-valuemax={batch.totalKg}
                      aria-label="Remaining harvest availability"
                    />
                  </div>
                  <p className="type-caption text-muted-foreground">{availablePercent}% still available</p>
                </div>
                <Button asChild size="lg" className="w-full">
                  <Link href={soldOut ? "/batches" : ctaHref}>
                    {soldOut
                      ? "Browse other harvests"
                      : !user
                        ? "Sign in to pre-order"
                        : user.role === "user"
                          ? "Pre-order this harvest"
                          : "Go to dashboard"}
                  </Link>
                </Button>
                {!user ? (
                  <p className="text-center text-xs text-muted-foreground">
                    You&apos;ll return to this harvest after signing in.
                  </p>
                ) : null}
              </CardContent>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div key={fact.label} className="flex items-start gap-3 rounded-lg border bg-card p-3 card-shadow">
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="type-caption text-muted-foreground">{fact.label}</p>
                      <p className="truncate text-sm font-medium">{fact.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Card>
              <CardContent className="space-y-2 pt-6">
                <p className="type-caption uppercase tracking-wide text-muted-foreground">Grown by</p>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <UserRound className="size-4 text-primary" aria-hidden="true" /> {batch.operatorName}
                </p>
                <p className="text-sm text-muted-foreground">{batch.farmName} · {batch.district}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
