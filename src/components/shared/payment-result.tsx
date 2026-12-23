import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PaymentResult({
  title,
  description,
  tone = "default",
}: {
  title: string;
  description: string;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const toneClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    danger: "text-destructive",
  }[tone];

  return (
    <div className="space-y-4 text-center">
      <h1 className={cn("text-2xl font-semibold", toneClass)}>{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
      <Button asChild variant="outline">
        <Link href="/dashboard/user/orders">Go to my orders</Link>
      </Button>
    </div>
  );
}
