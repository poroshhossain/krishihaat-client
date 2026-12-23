import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  open: "border-success/30 bg-success/10 text-success",
  confirmed: "border-success/30 bg-success/10 text-success",
  paid: "border-success/30 bg-success/10 text-success",
  VALID: "border-success/30 bg-success/10 text-success",
  delivered: "border-primary/30 bg-primary/10 text-primary",
  dispatched: "border-accent/40 bg-accent/10 text-warning",
  pending: "border-accent/40 bg-accent/10 text-warning",
  unpaid: "border-accent/40 bg-accent/10 text-warning",
  refund_pending: "border-warning/40 bg-warning/10 text-warning",
  FAILED: "border-destructive/30 bg-destructive/10 text-destructive",
  CANCELLED: "border-destructive/30 bg-destructive/10 text-destructive",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  cancelled: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function StatusBadge({
  status,
  className,
  label,
}: {
  status: string;
  className?: string;
  label?: string;
}) {
  const text = label ?? status.replace(/_/g, " ");
  return (
    <Badge
      variant="outline"
      className={cn("capitalize", STATUS_STYLES[status] ?? "text-muted-foreground", className)}
    >
      {text}
    </Badge>
  );
}
