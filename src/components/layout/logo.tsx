import Link from "next/link";
import { Sprout } from "lucide-react";

import { APP_NAME } from "@/constants/app";
import { cn } from "@/lib/utils";

export function Logo({
  showName = true,
  href = "/",
  className,
}: {
  showName?: boolean;
  href?: string | null;
  className?: string;
}) {
  const content = (
    <>
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="size-5" aria-hidden="true" />
      </span>
      {showName ? (
        <span className="text-lg font-semibold tracking-tight text-primary">{APP_NAME}</span>
      ) : null}
    </>
  );

  const classes = cn("inline-flex items-center gap-2", className);

  return href ? (
    <Link href={href} className={classes} aria-label={`${APP_NAME} home`}>
      {content}
    </Link>
  ) : (
    <span className={classes}>{content}</span>
  );
}
