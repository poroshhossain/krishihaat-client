/**
 * Validates a post-login redirect target.
 *
 * Only same-origin, root-relative paths are accepted. Scheme-relative URLs
 * (`//evil.com`), backslash tricks, control characters and auth routes are
 * rejected so a query parameter can never become an open redirect or a
 * login loop.
 */
const ORIGIN = "https://krishihaat.local";

export function sanitizeRedirectPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return null;

  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return null;
  }

  if (!decoded.startsWith("/") || decoded.startsWith("//")) return null;
  if (decoded.includes("\\")) return null;
  if (/[\u0000-\u001F\u007F]/.test(decoded)) return null;

  let url: URL;
  try {
    url = new URL(decoded, ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== ORIGIN) return null;
  if (url.pathname === "/login" || url.pathname === "/register") return null;

  return `${url.pathname}${url.search}${url.hash}`;
}
