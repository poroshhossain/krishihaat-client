/** Browser-safe public configuration. Never add secrets here. */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  betterAuthUrl: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:3000",
};
