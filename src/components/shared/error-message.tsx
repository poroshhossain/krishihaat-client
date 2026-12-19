import { CircleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export function ErrorMessage({
  message,
  className,
  id,
}: {
  message?: string;
  className?: string;
  id?: string;
}) {
  if (!message) return null;
  return (
    <p id={id} className={cn("flex items-center gap-1.5 text-sm text-destructive", className)} role="alert">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function ApiErrorNotice({
  title = "Request failed",
  message,
  className,
}: {
  title?: string;
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm",
        className,
      )}
      role="alert"
    >
      <p className="font-medium text-destructive">{title}</p>
      <p className="mt-1 text-muted-foreground">{message}</p>
    </div>
  );
}
