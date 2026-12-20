"use client";

import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";

/** Error state with a server refresh action for failed API reads. */
export function RetryError({
  title = "We couldn't load this content",
  message = "The marketplace service may be unavailable. Please try again.",
}: {
  title?: string;
  message?: string;
}) {
  const router = useRouter();
  return <ErrorState title={title} message={message} onRetry={() => router.refresh()} />;
}
