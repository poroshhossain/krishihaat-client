"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Pagination } from "@/components/shared/pagination";

/** URL-backed pagination so a reload keeps the current page and filters. */
export function UrlPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const go = (nextPage: number) => {
    const next = new URLSearchParams(params.toString());
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return <Pagination page={page} totalPages={totalPages} onPageChange={go} />;
}
