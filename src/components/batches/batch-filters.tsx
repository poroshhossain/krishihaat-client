"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CROP_CATEGORIES } from "@/constants/app";
import { BD_DIVISIONS } from "@/constants/districts";

const SORT_OPTIONS = [
  { value: "harvest-asc", label: "Harvest date: soonest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "latest", label: "Newest first" },
];

/** Server-driven filters; every change is reflected in the URL so reload preserves results. */
export function BatchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page"); // Any filter change returns to page 1.
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const search = params.get("search") ?? "";
  // Derive the input value from the URL when navigation changes it (back/forward,
  // Clear filters), while keeping local keystrokes responsive between debounces.
  const [input, setInput] = useState({ url: search, draft: search });
  const draft = input.url === search ? input.draft : search;
  const setDraft = (value: string) => setInput({ url: search, draft: value });

  // Debounce URL updates while typing so each keystroke does not trigger navigation.
  useEffect(() => {
    const next = draft.trim() || null;
    if (next === (search || null)) return;
    const timer = setTimeout(() => update("search", next), 350);
    return () => clearTimeout(timer);
    // `update` closes over `params`; only react to draft/search changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, search]);

  const category = params.get("category") ?? "";
  const district = params.get("district") ?? "";
  const sort = params.get("sort") ?? "harvest-asc";
  const hasFilters = Boolean(search || category || district || params.get("sort"));

  return (
    <div className="space-y-3 rounded-xl border bg-card p-4 card-shadow">
      <div className="grid gap-3 md:grid-cols-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground" htmlFor="batch-search">
            Search
          </label>
          <SearchInput
            id="batch-search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onClear={() => {
              setDraft("");
              update("search", null);
            }}
            placeholder="Title or crop…"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <Select value={category || "all"} onValueChange={(value) => update("category", value === "all" ? null : value)}>
            <SelectTrigger aria-label="Filter by category"><SelectValue placeholder="All categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CROP_CATEGORIES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">District</label>
          <Select value={district || "all"} onValueChange={(value) => update("district", value === "all" ? null : value)}>
            <SelectTrigger aria-label="Filter by district"><SelectValue placeholder="All districts" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All districts</SelectItem>
              {BD_DIVISIONS.map((division) => (
                <div key={division.name}>
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {division.name}
                  </div>
                  {division.districts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </div>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">Sort by</label>
          <Select value={sort} onValueChange={(value) => update("sort", value === "harvest-asc" ? null : value)}>
            <SelectTrigger aria-label="Sort harvests"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasFilters ? (
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push(pathname)}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
