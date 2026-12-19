import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Consistent page-level heading used across public and dashboard pages. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="space-y-2">
        {eyebrow ? (
          <p className="type-caption uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        ) : null}
        <h1 className="type-h1 text-foreground">{title}</h1>
        {description ? (
          <p className="max-w-2xl type-body text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
