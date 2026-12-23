import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  tone = "default",
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  trend?: { value: string; direction: "up" | "down"; label?: string };
  tone?: "default" | "success" | "accent";
  className?: string;
}) {
  const toneClasses = {
    default: "text-primary",
    success: "text-success",
    accent: "text-warning",
  } as const;

  return (
    <Card className={cn("h-full", className)}>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="type-caption uppercase tracking-wide text-muted-foreground">{label}</p>
          {Icon ? (
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary", toneClasses[tone])}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
          ) : null}
        </div>
        <p className="type-h2 tabular-nums">{value}</p>
        <div className="flex flex-wrap items-center gap-2">
          {trend ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                trend.direction === "up"
                  ? "bg-success/12 text-success"
                  : "bg-destructive/10 text-destructive",
              )}
            >
              {trend.direction === "up" ? (
                <ArrowUpRight className="size-3" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="size-3" aria-hidden="true" />
              )}
              {trend.value}
            </span>
          ) : null}
          {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
