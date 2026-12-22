# KrishiHaat Client — API Integration Contract (Proposed)

> **Status:** For review. No API service files were created in this phase.
> Backend authority: `krishihaat-server/docs/API_DOCUMENTATION.md` §3.2–3.7, `AI_ASSISTANT_API.md`, `AUTHENTICATION_FLOW.md`.

## 1. Base configuration

```
NEXT_PUBLIC_API_URL = http://localhost:5000/api
NEXT_PUBLIC_AUTH_URL = http://localhost:5000   # Better Auth is hosted on the Express server
```

All requests are JSON. Protected requests send `Authorization: Bearer <JWT>` obtained from Better Auth's JWT plugin. The browser never calls Gemini or Stripe APIs directly.

## 2. Typed service layers

```
lib/api/client.ts       request<T>(path, { method, body, query, auth, signal })
lib/api/server.ts       publicFetch<T>(path, query?)   // server-only, no token
lib/api/token.ts        getBackendToken(forceRefresh?) // in-memory JWT
lib/api/endpoints/
  crops.ts  batches.ts  orders.ts  payments.ts  ai.ts  admin.ts  user.ts
types/api.ts            DTOs (Batch, Crop, Order, Payment, Paginated<T>, ApiError, ...)
```

`request` normalises every failure into:

```ts
type ApiError = {
  status: number;
  code:
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "CONFLICT"
    | "VALIDATION_ERROR"
    | "PAYMENT_ERROR"
    | "AI_ERROR"
    | "INTERNAL_ERROR";
  message: string;
  details?: unknown;
};
```

It throws `ApiError`; UI components map `code` to user-facing copy and `details` to form field errors.

## 3. Endpoint contract used by the client

### Public (no token)

| Method | Path           | Query / body                                                                                                                 | Response                                        |
| ------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| GET    | `/crops`       | `category?`, `isActive?`                                                                                                     | `Crop[]` (active-only for anonymous)            |
| GET    | `/crops/:id`   | —                                                                                                                            | `Crop` or 404                                   |
| GET    | `/batches`     | `search`, `category`, `district`, `sort=price-asc\|price-desc\|harvest-asc`, `page` (default 1), `limit` (default 9, max 50) | `{ batches: Batch[], total, page, totalPages }` |
| GET    | `/batches/:id` | —                                                                                                                            | `Batch` or 404                                  |

### Authenticated — buyer

| Method    | Path                    | Body / query                                                                | Response                                                                       |
| --------- | ----------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| GET/PATCH | `/users/me`             | profile fields only                                                         | `User`                                                                         |
| POST      | `/orders`               | `{ batchId, quantityKg, buyerPhone?, deliveryAddress?, deliveryDistrict? }` | `Order` (201) with server-computed `totalAmount`, `tranId`, `pending`/`unpaid` |
| GET       | `/orders/my`            | `page`, `limit`                                                             | `{ orders, total, page, totalPages }`                                          |
| GET       | `/orders/:id`           | —                                                                           | `Order` (own only)                                                             |
| POST      | `/payments/checkout-session`    | `{ orderId }`                                                               | `{ checkoutUrl, sessionId, orderId, tranId, amount, currency }`                               |
| GET       | `/payments/my`          | `page`, `limit`                                                             | `{ payments, total, page, totalPages }`                                        |
| GET       | `/payments/:id`         | —                                                                           | `Payment` (own only)                                                           |
| POST      | `/ai/harvest-assistant` | `{ message }` (3–500 chars)                                                 | `{ answer, intent, batches[], meta }`                                          |

### Authenticated — operator

| Method | Path                           | Body / query                                                                                                    | Response                                                     |
| ------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| POST   | `/batches`                     | `{ cropId, title, description, image, district, harvestDate, totalKg, pricePerKg, minOrderKg, deliveryCharge }` | `Batch` (201), `open`, `availableKg = totalKg`               |
| PATCH  | `/batches/:id`                 | partial editable fields                                                                                         | `Batch` (only open, owner)                                   |
| PATCH  | `/batches/:id/status`          | `{ status }` from allowed set                                                                                   | `Batch`; cascades orders                                     |
| DELETE | `/batches/:id`                 | —                                                                                                               | `Batch` or 409 if committed orders                           |
| GET    | `/batches/mine`                | optional `page`, `limit`                                                                                        | `Batch[]`, or `{ batches, total, page, totalPages }` when paged |
| GET    | `/operator/batches/:id/orders` | `page`, `limit`                                                                                                 | `{ orders, total, page, totalPages }`                        |
| GET    | `/operator/stats`              | —                                                                                                               | array of `{ kgSold, revenue, orders, title, cropName, ... }` |
| PATCH  | `/orders/:id/status`           | `{ status }`                                                                                                    | `Order`                                                      |

### Authenticated — admin

| Method            | Path                      | Body / query              | Response                                                                                                             |
| ----------------- | ------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| GET               | `/admin/users`            | `role?`, `isVerified?`    | safe user DTOs (no secrets)                                                                                          |
| PATCH             | `/admin/users/:id/verify` | `{ isVerified: boolean }` | safe user DTO                                                                                                        |
| GET               | `/admin/batches`          | `status?`                 | batch+operator+crop+sold/total rows                                                                                  |
| GET               | `/admin/payments`         | `status?`                 | payment audit rows                                                                                                   |
| GET               | `/admin/stats`            | —                         | `{ totalUsers, totalOperators, waitingForVerification, totalBatches, totalValidRevenue, chart: [{label, revenue}] }` |
| POST/PATCH/DELETE | `/crops` etc.             | admin crop payloads       | `Crop`                                                                                                               |

## 4. Documented-but-unimplemented endpoints — do not call

The backend's endpoint table lists `GET /api/payments/order/:orderId` and `POST /api/ai/insights`; neither route exists in the running server. Use `/payments/my` + `/payments/:id` and `/ai/harvest-assistant` instead. This mismatch is an open backend issue.

## 5. JWT handling

```
authClient.token() -> { token }        // Better Auth JWT plugin, EdDSA, ~15m expiry
```

- Store the token only in a module-scoped variable (never `localStorage`, never a cookie we write, never a query string).
- Cache with a TTL safely shorter than expiry; use a single in-flight promise (single-flight) so parallel requests share one token fetch.
- Attach as `Authorization: Bearer <token>`.
- On `401 UNAUTHORIZED`: call `token(true)` to force refresh and retry once; on second 401, `authClient.signOut()` and redirect to `/login`.
- On `403 FORBIDDEN`: show "You don't have access to this action"; do not retry.
- Role/verification UI comes from Better Auth session; backend is authoritative.
- Verify at implementation that `authClient.token()` exists in installed Better Auth v1.7.30; the plugin's client module exposes `jwks()` directly, so the documented method name must be validated before use.

## 6. Status and error mapping

| Backend status/code    | UI behaviour                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| 401 `UNAUTHORIZED`     | refresh-once, then sign-out + login redirect                                                              |
| 403 `FORBIDDEN`        | inline notice / toast, no retry                                                                           |
| 404 `NOT_FOUND`        | call `notFound()` on server pages; inline empty state in client lists                                     |
| 409 `CONFLICT`         | contextual copy: duplicate crop name, batch used by orders, invalid status transition, insufficient stock |
| 422 `VALIDATION_ERROR` | map `details` to React Hook Form fields; general toast fallback                                           |
| 503/502 `AI_ERROR`     | assistant: friendly "assistant busy" bubble with retry                                                    |
| 502 `PAYMENT_ERROR`    | payment initiation failure: "Could not start payment, try again"                                          |
| 500 `INTERNAL_ERROR`   | generic retry state; never show raw details                                                               |

## 7. Forms and money

- Zod schemas mirror backend validation and live in `lib/validation/*`.
- The order form submits **only** `batchId`, `quantityKg` and delivery details. Price, charge, total, buyer/operator identity, status and tranId are server-owned and must never appear in client payloads.
- Display totals only from API responses. No client-side `price × quantity` calculation.
- Batch status controls only offer backend-allowed transitions: `open → dispatched|cancelled`, `dispatched → delivered`.

## 8. Payment result flow

Backend callbacks target the Express server, not Next.js. The browser returns to `/payment/success|fail|cancel` on this app. Those pages:

1. read `orderId` from query string (or the most recent order from `/orders/my`),
2. call `GET /orders/:id` with Bearer token,
3. poll a bounded number of times while status is `pending`,
4. render the server's status and a link to `/dashboard/orders`.

They must not interpret gateway `val_id` or claim success from the redirect alone.

## 9. Development data

Use the backend's idempotent seed (`npm run seed` in `krishihaat-server`) to populate real crops/operators/batches/orders/payments. Never replace API responses with hardcoded fixtures in UI code.
