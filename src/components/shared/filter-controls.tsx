"use client";

import type { ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function FilterControls({
  children,
  onClear,
  activeCount = 0,
  className,
}: {
  children: ReactNode;
  onClear?: () => void;
  activeCount?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-4 card-shadow sm:flex-row sm:items-end",
        className,
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground sm:hidden">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
      </div>
      <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      {onClear && activeCount > 0 ? (
        <Button type="button" variant="ghost" size="sm" onClick={onClear} className="self-start">
          Clear filters ({activeCount})
        </Button>
      ) : null}
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  onValueChange,
  options,
  placeholder = "All",
}: {
  label: string;
  value?: string;
  onValueChange: (value: string) => void;
  options: ReadonlyArray<{ value: string; label: string }>;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
