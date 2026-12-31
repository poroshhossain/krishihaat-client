import { assertConfiguredPublicUrls, env } from "@/lib/env";
import type { ApiErrorPayload } from "@/types/api";

export type ApiErrorKind =
  | "config"
  | "network"
  | "auth"
  | "validation"
  | "rate_limit"
  | "provider"
  | "server"
  | "not_found"
  | "unknown";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorPayload["code"];
  readonly details?: unknown;
  readonly kind: ApiErrorKind;

  constructor(payload: ApiErrorPayload, status: number, kind?: ApiErrorKind) {
    super(payload.message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
    this.kind = kind ?? classifyApiError(status, payload.code, payload.message);
  }
}

function classifyApiError(
  status: number,
  code: ApiErrorPayload["code"],
  message: string,
): ApiErrorKind {
  if (status === 0) return /not configured/i.test(message) ? "config" : "network";
  if (status === 401 || status === 403) return "auth";
  if (status === 404) return "not_found";
  if (status === 422) return "validation";
  if (status === 429 || /rate limit|free-tier limit/i.test(message)) return "rate_limit";
  if (code === "AI_ERROR" || code === "PAYMENT_ERROR") return "provider";
  if (status >= 500) return "server";
  return "unknown";
}

type QueryValue = string | number | boolean | undefined;

export type ApiRequestOptions<TBody> = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: TBody;
  token?: string;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
};

const baseUrl = env.apiBaseUrl.replace(/\/$/, "");

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions<unknown> = {},
): Promise<T> {
  try {
    assertConfiguredPublicUrls();
  } catch (error) {
    throw new ApiRequestError(
      {
        message: error instanceof Error ? error.message : "API URL is not configured",
        code: "INTERNAL_ERROR",
      },
      0,
      "config",
    );
  }

  const url = new URL(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const doFetch = (authorization?: string) =>
    fetch(url, {
      method: options.method ?? "GET",
      headers: authorization ? { ...headers, Authorization: authorization } : headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });

  let response: Response;
  try {
    response = await doFetch();
    // A cached JWT can be rejected after a session rotation or expiry. Refresh
    // once in the browser before surfacing an auth error to the user.
    if (response.status === 401 && options.token && typeof window !== "undefined") {
      const { getBackendToken } = await import("@/lib/auth-utils");
      const refreshed = await getBackendToken(true);
      if (refreshed && refreshed !== options.token) {
        response = await doFetch(`Bearer ${refreshed}`);
      }
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiRequestError(
      {
        message:
          "Cannot reach the KrishiHaat server. Check your connection, API URL, and CORS origins, then try again.",
        code: "INTERNAL_ERROR",
      },
      0,
      "network",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    (T & Partial<ApiErrorPayload>) | null;

  if (!response.ok) {
    throw new ApiRequestError(
      {
        message: payload?.message ?? "Request failed",
        code: payload?.code ?? "INTERNAL_ERROR",
        details: payload?.details,
      },
      response.status,
    );
  }

  return payload as T;
}
