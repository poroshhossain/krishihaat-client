"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import { env } from "@/lib/env";

/**
 * Browser client for the single Better Auth instance hosted on the Express
 * server. Session cookies are sent cross-origin, so credentials are included.
 * The schema mirrors the server's `user.additionalFields` (cross-repo type
 * sharing is avoided by declaring it here).
 */
export const authClient = createAuthClient({
  baseURL: env.authUrl,
  fetchOptions: { credentials: "include" },
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: {
          type: ["user", "operator", "admin"],
          required: false,
          defaultValue: "user",
          input: true,
          returned: true,
        },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        isVerified: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
          returned: true,
        },
      },
    } as const),
  ],
});
