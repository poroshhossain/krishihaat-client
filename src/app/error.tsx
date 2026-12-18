"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function GlobalRouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <ErrorState
        title="We hit a snag"
        message={error.message || "The page could not be loaded. Please try again."}
        onRetry={retry}
        className="max-w-lg"
      />
    </div>
  );
}
