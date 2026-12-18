import { env } from "@/lib/env";
import type { ApiErrorPayload } from "@/types/api";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorPayload["code"];
  readonly details?: unknown;

  constructor(payload: ApiErrorPayload, status: number) {
    super(payload.message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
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
  const url = new URL(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value));
  });

  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  });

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
