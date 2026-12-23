/** Browser-safe public configuration. Never add secrets here. */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  /** Public base URL of the Express server that hosts Better Auth. */
  authUrl: process.env.NEXT_PUBLIC_AUTH_URL ?? "http://localhost:5000",
  /** Only show the real Google button when the server has OAuth configured. */
  googleOAuthEnabled: process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true",
};

/**
 * On an HTTPS deployment, falling back to http://localhost:5000 means the
 * deployed environment variables were not configured. Callers get an explicit
 * configuration error instead of a misleading "Network error".
 */
export function assertConfiguredPublicUrls(): void {
  if (typeof window === "undefined" || window.location.protocol !== "https:") return;
  if (
    !process.env.NEXT_PUBLIC_API_URL ||
    env.apiBaseUrl.includes("localhost") ||
    env.authUrl.includes("localhost")
  ) {
    throw new Error(
      "Server URL is not configured for this deployment. Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_AUTH_URL to the production backend origin.",
    );
  }
}
