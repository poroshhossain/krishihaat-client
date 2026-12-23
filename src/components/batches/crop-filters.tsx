"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { CROP_CATEGORIES } from "@/constants/app";
import { cn } from "@/lib/utils";

/** Server-driven category filter kept in the URL so reloads keep the same view. */
export function CropFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const active = params.get("category") ?? "";

  const select = (category: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (category) next.set("category", category);
    else next.delete("category");
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter crops by category">
      <Button
        type="button"
        size="sm"
        variant={active === "" ? "default" : "outline"}
        aria-pressed={active === ""}
        onClick={() => select(null)}
      >
        All crops
      </Button>
      {CROP_CATEGORIES.map((category) => (
        <Button
          key={category}
          type="button"
          size="sm"
          variant={active === category ? "default" : "outline"}
          aria-pressed={active === category}
          onClick={() => select(category)}
          className={cn("capitalize")}
        >
          {category}
        </Button>
      ))}
    </div>
  );
}
