"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";
import { CROP_CATEGORIES } from "@/constants/app";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest batches" },
  { href: "/crops", label: "Crops" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About KrishiHaat" },
];

const socials = [
  { label: "X", href: "https://x.com", icon: "x" },
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
  { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
] as const;

function SocialIcon({ name }: { name: (typeof socials)[number]["icon"] }) {
  if (name === "x") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="currentColor">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.3 22H3.2l7.3-8.3L2.8 2h6.4l4.4 5.8L18.9 2Zm-1.1 18h1.7L8.4 3.9H6.6L17.8 20Z" />
      </svg>
    );
  }
  if (name === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="currentColor">
        <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" fill="currentColor">
      <path d="M6.5 8.5H3V21h3.5V8.5ZM4.7 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM21 13.5c0-3.3-1.8-5.4-4.3-5.4-2 0-2.9 1.1-3.4 1.9V8.5H10V21h3.3v-6.6c0-1.7.8-2.7 2.1-2.7 1.2 0 1.7.9 1.7 2.7V21H21v-7.5Z" />
    </svg>
  );
}

const subscribe = () => () => {};
const getServerYear = () => 0;
const getClientYear = () => new Date().getFullYear();

export function SiteFooter() {
  // The server snapshot is stable for prerendering; the real year resolves on the client.
  const year = useSyncExternalStore(subscribe, getClientYear, getServerYear);

  return (
    <footer className="mt-auto border-t bg-secondary/40">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            KrishiHaat connects verified grower groups with buyers across Bangladesh — fresh
            harvests, fair prices and transparent pre-orders.
          </p>
          <div className="flex items-center gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="flex size-9 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <SocialIcon name={social.icon} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold">Quick links</h2>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold">Crop categories</h2>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            {CROP_CATEGORIES.map((category) => (
              <li key={category}>
                <Link href={`/crops?category=${encodeURIComponent(category)}`} className="transition-colors hover:text-primary">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold">Contact</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href="mailto:hello@krishihaat.com" className="hover:text-primary">
                hello@krishihaat.com
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href="tel:+8801710000000" className="hover:text-primary">
                +880 1710-000000
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="pb-6">
        <Separator />
        <p className="pt-6 text-xs text-muted-foreground">
          © {year || ""} KrishiHaat. Grown with care in Bangladesh.
        </p>
      </Container>
    </footer>
  );
}
