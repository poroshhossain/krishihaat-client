"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type SearchableOption = { value: string; label: string; group?: string };

type SearchableSelectProps = {
  options: SearchableOption[];
  value?: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/**
 * Accessible, searchable single-select. Options may carry a `group` label,
 * which is rendered as a non-interactive heading (used for districts by
 * division). Keyboard: Arrow keys, Home/End, Enter to select, Escape to close.
 */
export function SearchableSelect({
  options,
  value,
  onValueChange,
  onBlur,
  placeholder = "Select an option",
  searchPlaceholder = "Search…",
  emptyMessage = "No matches found",
  id,
  disabled = false,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: SearchableSelectProps) {
  const generatedId = React.useId();
  const listId = `${generatedId}-listbox`;
  const triggerId = id ?? `${generatedId}-trigger`;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(needle) ||
        option.group?.toLowerCase().includes(needle),
    );
  }, [options, query]);

  const selectedLabel = options.find((option) => option.value === value)?.label;
  const activeId = filtered.length ? `${generatedId}-option-${activeIndex}` : undefined;

  const close = React.useCallback(
    (refocusTrigger = false) => {
      setOpen(false);
      setQuery("");
      onBlur?.();
      if (refocusTrigger) requestAnimationFrame(() => triggerRef.current?.focus());
    },
    [onBlur],
  );

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, close]);

  React.useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  React.useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const select = (option: SearchableOption) => {
    onValueChange(option.value);
    close(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(Math.max(filtered.length - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[activeIndex];
      if (option) select(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        onClick={() => {
          if (open) {
            close();
            return;
          }
          setQuery("");
          setActiveIndex(0);
          setOpen(true);
        }}
        onBlur={() => {
          if (!open) onBlur?.();
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          ariaInvalid && "border-destructive focus-visible:ring-destructive",
          open && "border-primary ring-2 ring-ring/20",
        )}
      >
        <span className={cn("truncate", !selectedLabel && "text-muted-foreground")}>
          {selectedLabel ?? placeholder}
        </span>
        <ChevronDown
          className={cn("size-4 shrink-0 opacity-60 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover p-2 text-popover-foreground card-shadow">
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              role="combobox"
              aria-label={ariaLabel ? `${ariaLabel} search` : "Search options"}
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeId}
              aria-invalid={ariaInvalid}
              aria-describedby={ariaDescribedBy}
              placeholder={searchPlaceholder}
              autoComplete="off"
              className="h-9 pl-9"
            />
          </div>

          <div id={listId} role="listbox" aria-label={ariaLabel} className="max-h-56 overflow-y-auto overscroll-contain">
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
            ) : (
              filtered.map((option, index) => {
                const showGroup = index === 0 || filtered[index - 1]?.group !== option.group;
                const isSelected = option.value === value;
                const isActive = index === activeIndex;

                return (
                  <React.Fragment key={option.value}>
                    {showGroup && option.group ? (
                      <div
                        role="presentation"
                        className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                      >
                        {option.group}
                      </div>
                    ) : null}
                    <button
                      ref={(node) => {
                        optionRefs.current[index] = node;
                      }}
                      id={`${generatedId}-option-${index}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => select(option)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                        isActive ? "bg-secondary text-secondary-foreground" : "hover:bg-secondary/60",
                      )}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected ? <Check className="size-4 shrink-0 text-primary" aria-hidden="true" /> : null}
                    </button>
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
