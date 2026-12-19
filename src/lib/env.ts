/** Browser-safe public configuration. Never add secrets here. */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  /** Public base URL of the Express server that hosts Better Auth. */
  authUrl: process.env.NEXT_PUBLIC_AUTH_URL ?? "http://localhost:5000",
  /** Only show the real Google button when the server has OAuth configured. */
  googleOAuthEnabled: process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true",
};
