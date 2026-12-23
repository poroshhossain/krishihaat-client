"use client";

import { Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { SearchInput } from "@/components/shared/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CROP_CATEGORIES } from "@/constants/app";
import { BD_DIVISIONS } from "@/constants/districts";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "harvest-asc", label: "Harvest: soonest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "latest", label: "Newest first" },
];

type Chip = { key: string; label: string; value: string | null };

/**
 * Modern two-column catalogue shell: sticky desktop filter sidebar and a
 * slide-out filter drawer on mobile/tablet. All filter state lives in the URL,
 * so server-driven results survive reloads and back/forward navigation.
 */
export function BatchCatalogueShell({
  total,
  children,
}: {
  total: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const district = params.get("district") ?? "";
  const inStock = params.get("inStock") === "true";
  const sort = params.get("sort") ?? "harvest-asc";

  // Keep local keystrokes responsive; push to the URL after a short debounce.
  const [input, setInput] = useState({ url: search, draft: search });
  const draft = input.url === search ? input.draft : search;
  const setDraft = (value: string) => setInput({ url: search, draft: value });

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page"); // Any filter change returns to page 1.
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  useEffect(() => {
    const next = draft.trim() || null;
    if (next === (search || null)) return;
    const timer = setTimeout(() => update({ search: next }), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, search]);

  const chips: Chip[] = [
    ...(search ? [{ key: "search", label: `Search: ${search}`, value: null }] : []),
    ...(category ? [{ key: "category", label: category, value: null }] : []),
    ...(district ? [{ key: "district", label: district, value: null }] : []),
    ...(inStock ? [{ key: "inStock", label: "In stock only", value: null }] : []),
  ];
  const clearAll = () => {
    setDraft("");
    router.push(pathname);
  };

  const panel = (idPrefix: string) => (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">Filters</h2>
          {chips.length > 0 ? (
            <Badge variant="harvest" className="tabular-nums">{chips.length}</Badge>
          ) : null}
        </div>
        {chips.length > 0 ? (
          <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={clearAll}>
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </Button>
        ) : null}
      </div>

      <div className="space-y-2">
        <label htmlFor={`${idPrefix}-batch-search`} className="text-xs font-medium text-muted-foreground">
          Search harvests
        </label>
        <SearchInput
          id={`${idPrefix}-batch-search`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onClear={() => {
            setDraft("");
            update({ search: null });
          }}
          placeholder="Title or crop name…"
        />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Category</p>
        <div className="flex flex-col gap-1" role="radiogroup" aria-label="Filter by category">
          <button
            type="button"
            role="radio"
            aria-checked={category === ""}
            onClick={() => update({ category: null })}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
              category === ""
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            )}
          >
            All categories
            {category === "" ? <Check className="size-4" aria-hidden="true" /> : null}
          </button>
          {CROP_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={category === item}
              onClick={() => update({ category: category === item ? null : item })}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                category === item
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              {item}
              {category === item ? <Check className="size-4" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground" htmlFor={`${idPrefix}-district-filter`}>
          District
        </label>
        <Select
          value={district || "all"}
          onValueChange={(value) => update({ district: value === "all" ? null : value })}
        >
          <SelectTrigger id={`${idPrefix}-district-filter`} aria-label="Filter by district">
            <SelectValue placeholder="All 64 districts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All districts</SelectItem>
            {BD_DIVISIONS.map((division) => (
              <div key={division.name}>
                <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {division.name}
                </div>
                {division.districts.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-3 border-t pt-4">
        <div>
          <p className="text-sm font-medium text-foreground">In stock only</p>
          <p className="text-xs text-muted-foreground">Hide sold-out harvests</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={inStock}
          aria-label="In stock only"
          onClick={() => update({ inStock: inStock ? null : "true" })}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            inStock ? "bg-primary" : "bg-muted-foreground/30",
          )}
        >
          <span
            className={cn(
              "size-5 rounded-full bg-background shadow-sm transition-transform",
              inStock ? "translate-x-5" : "translate-x-0.5",
            )}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="hidden lg:block" aria-label="Harvest filters">
        <div className="sticky top-24 rounded-xl border bg-card p-5 card-shadow">{panel("desktop")}</div>
      </aside>

      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 card-shadow lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filters
                {chips.length > 0 ? (
                  <Badge variant="harvest" className="ml-1 tabular-nums">{chips.length}</Badge>
                ) : null}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(320px,88vw)] overflow-y-auto sm:w-80">
              <SheetTitle className="sr-only">Filter harvests</SheetTitle>
              {panel("mobile")}
              <Button type="button" className="mt-6 w-full" onClick={() => setDrawerOpen(false)}>
                Show {total} {total === 1 ? "harvest" : "harvests"}
              </Button>
            </SheetContent>
          </Sheet>

          <p className="hidden text-sm text-muted-foreground sm:block lg:hidden">
            {total} {total === 1 ? "harvest" : "harvests"}
          </p>

          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="batch-sort" className="text-xs font-medium text-muted-foreground">
              Sort
            </label>
            <Select
              value={sort}
              onValueChange={(value) => update({ sort: value === "harvest-asc" ? null : value })}
            >
              <SelectTrigger id="batch-sort" aria-label="Sort harvests" className="w-[176px] sm:w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  if (chip.key === "search") {
                    setDraft("");
                    update({ search: null });
                  } else {
                    update({ [chip.key]: chip.value });
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border bg-secondary/50 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
              >
                {chip.label}
                <X className="size-3 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">Remove {chip.label}</span>
              </button>
            ))}
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={clearAll}>
              Clear all
            </Button>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}
