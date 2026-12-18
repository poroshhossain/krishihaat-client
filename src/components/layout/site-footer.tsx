import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";

const explore = [
  { href: "/crops", label: "Crops" },
  { href: "/batches", label: "Open harvests" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-secondary/40 py-12">
      <Container className="grid gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Pre-order Bangladesh&apos;s harvest directly from verified farmers, before the crop is
            picked.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Explore</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {explore.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Built for Bangladesh</h2>
          <p className="text-sm text-muted-foreground">
            Transparent pricing, verified operators and fair pre-orders — rooted in local harvests.
          </p>
        </div>
      </Container>
      <Container className="mt-8">
        <Separator />
        <p className="pt-6 text-xs text-muted-foreground">
          KrishiHaat — an agricultural pre-order marketplace.
        </p>
      </Container>
    </footer>
  );
}
