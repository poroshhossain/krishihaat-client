import type { NextConfig } from "next";

// Use 127.0.0.1 locally to avoid Node's IPv6 localhost resolution to ::1.
// In production the env var is mandatory so rewrites never point at localhost.
const authOrigin = (
  process.env.NEXT_PUBLIC_AUTH_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:5000")
).replace(/\/$/, "");
if (!authOrigin) {
  throw new Error("NEXT_PUBLIC_AUTH_URL must be set for the production auth proxy");
}

const nextConfig: NextConfig = {
  /**
   * Same-origin authentication proxy: browser → /api/auth/* → backend Better Auth.
   * The Set-Cookie response is scoped to the frontend origin, so SameSite cookies
   * persist across separate *.vercel.app deployments (vercel.app is a public suffix).
   * REST API calls to NEXT_PUBLIC_API_URL remain unchanged.
   */
  async rewrites() {
    return [{ source: "/api/auth/:path*", destination: `${authOrigin}/api/auth/:path*` }];
  },
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "5000", pathname: "/**" },
      { protocol: "https", hostname: "**", pathname: "/**" },
    ],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
