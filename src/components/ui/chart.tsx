import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ChartDatum = { label: string; value: number };

/** Lightweight, dependency-free bar chart that inherits the brand tokens. */
export function BarChart({
  data,
  label = "Bar chart",
  formatValue = (value) => String(value),
  className,
}: {
  data: ChartDatum[];
  label?: string;
  formatValue?: (value: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <div
      role="img"
      aria-label={`${label}: ${data.map((item) => `${item.label} ${formatValue(item.value)}`).join(", ")}`}
      className={cn("flex h-44 w-full items-end gap-2", className)}
    >
      {data.map((item, index) => (
        <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2">
          <span className="text-center text-[10px] font-medium tabular-nums text-muted-foreground">
            {formatValue(item.value)}
          </span>
          <div
            className="w-full rounded-t-md bg-chart-1 transition-all duration-300 hover:opacity-80"
            style={{
              height: `${Math.max(4, (item.value / max) * 100)}%`,
              opacity: 1 - index * 0.12,
            }}
            title={`${item.label}: ${formatValue(item.value)}`}
          />
          <span className="truncate text-center text-[10px] text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Compact trend line for stat cards and dashboards. */
export function Sparkline({
  values,
  label = "Trend",
  className,
}: {
  values: number[];
  label?: string;
  className?: string;
}) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 30 - ((value - min) / span) * 26 - 2;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      role="img"
      aria-label={`${label}: ${values.join(", ")}`}
      className={cn("h-8 w-full", className)}
    >
      <polyline
        points={points}
        fill="none"
        stroke="var(--chart-2)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="type-h3">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
