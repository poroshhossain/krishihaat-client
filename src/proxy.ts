import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route guard: remembers where an anonymous visitor wanted to go so
 * /login can return them there. This is NOT an authorization boundary — the
 * Express API verifies the Better Auth JWT and DB-backed role on every request.
 */
const SESSION_COOKIES = [
  "krishihaat.session_token",
  "__Secure-krishihaat.session_token",
  // Legacy cookies from deployments before advanced.cookiePrefix was applied.
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

export function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (hasSession) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "redirect",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/ai-assistant",
    "/batches/:id/preorder",
  ],
};
