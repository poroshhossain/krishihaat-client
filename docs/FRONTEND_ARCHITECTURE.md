# KrishiHaat Client — Frontend Architecture (Proposed)

> **Status:** Architecture for review. No application code was written in this phase.
> **Repository:** `krishihaat-client` only. This is a separate Next.js app; no Express backend code and no monorepo.

## 1. Source documents and known gaps

### Requirement authority

The original **Assignment 10** document was not found in either repository, the workspace, or git history. Searches covered PDFs, DOCX, assignment/requirement-named files and markdown files. All design items that are not explicitly in the current user prompt or the supplied backend documentation are marked **[ASSUMPTION]** and must be confirmed before implementation.

### Supplied backend contracts (read)

- `krishihaat-server/docs/API_DOCUMENTATION.md`
- `krishihaat-server/docs/AUTHENTICATION_FLOW.md`
- `krishihaat-server/docs/CLIENT_AUTH_CONFIG.md`
- `krishihaat-server/docs/AI_ASSISTANT_API.md`

Note: the backend `API_DOCUMENTATION.md` header still says "Proposed contract" and its table lists two endpoints that are **not implemented** (`GET /api/payments/order/:orderId`, `POST /api/ai/insights`; the real AI endpoint is `POST /api/ai/harvest-assistant`). The client will target the **implemented** endpoints documented in section 3.5/3.6/3.7 of that file, and the route-table mismatch is logged as an open issue.

### Current repository state (inspected, not modified)

- Minimal Next.js 16.5.3 App Router scaffold (`src/app/page.tsx` renders "Home"), Tailwind 4, React 19.
- Uncommitted Better Auth files already exist: `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`.
- `src/lib/auth.ts` uses `@better-auth/mongo-adapter` (installed) but currently has **no** `jwt()` plugin, no `baseURL`, no `additionalFields`, and no explicit secret wiring beyond env presence.
- `src/lib/auth-client.ts` hardcodes `http://localhost:3000` and has no `jwtClient()` plugin.
- `.env` contains `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DB_URL`, `DB_NAME`; no `NEXT_PUBLIC_*` variables yet.
- **Not installed yet:** shadcn/ui, Motion, React Hook Form, Zod, Sonner, Lucide React, TanStack Query/SWR. They are part of the requested stack and must be added in Phase 1.

## 2. Design principles

1. **Separation of repositories.** The client consumes REST APIs only. No backend source, Mongoose models, or business rules are imported.
2. **Server is authoritative.** Prices, totals, stock, roles, verification and order status always come from the backend. The client never recalculates money or decides permissions.
3. **No mock data when API data exists.** Every list/detail view reads from the backend (seeded dev data is real API data).
4. **Server Components for public reads; Client Components for interaction.** Public catalogue pages fetch directly from the Express API in Server Components. Forms, filters with local state, toasts, charts and token-attached requests live in Client Components.
5. **Thin client boundary.** `"use client"` is placed on leaf interactive components, not whole pages, to keep the client bundle small (per installed Next.js guide).
6. **Typed contracts.** All API payloads are typed from the backend contract in `src/types/api.ts`; forms use Zod schemas shared with React Hook Form.
7. **Graceful states everywhere.** Loading skeletons, expected-error messages, empty states and Sonner toasts are first-class UI states.
8. **Security by default.** Secrets stay server-side; only `NEXT_PUBLIC_*` values reach the browser; JWTs live in memory; role-based UI is a convenience, never the enforcement layer.

## 3. Layered structure

```
src/
  app/                         # routing only; layouts, pages, loading/error/not-found
    (marketing)/               # public site route group
    (auth)/                    # login/register route group
    (dashboard)/               # authenticated shell route group
    api/auth/[...all]/route.ts # Better Auth handler (already present)
    globals.css                # Tailwind v4 theme tokens
    layout.tsx                 # root layout (providers, Toaster)
  components/
    ui/                        # shadcn/ui primitives
    layout/                    # SiteHeader, SiteFooter, DashboardShell, Sidebar
    shared/                    # EmptyState, ErrorState, Pagination, FilterBar, etc.
    features/                  # domain UI (crops, batches, orders, payments, ai, admin)
  hooks/                       # small client hooks (useDebounce, useApiResource, etc.)
  lib/
    auth.ts                    # server-only Better Auth config
    auth-client.ts             # browser Better Auth client
    api/
      client.ts                # browser fetch wrapper + ApiError
      server.ts                # server-only public fetch wrapper
      token.ts                 # in-memory JWT provider
      endpoints/               # typed endpoint functions per domain
    validation/                # Zod form schemas
    utils.ts                   # cn(), formatters
  types/
    api.ts                     # DTOs mirroring backend responses
    auth.ts                    # session/role types
```

`lib/auth.ts` and `lib/api/server.ts` must `import "server-only"` so they can never be bundled into the browser (Next.js guide: "Preventing environment poisoning").

## 4. Data flow

### 4.1 Public browsing (no token)

```
Browser → Next.js Server Component
        → fetch(`${API_URL}/api/batches?...`)  (server-side, no Bearer needed)
        → render BatchGrid + Pagination
```

Server-side `fetch` calls in one page that are independent are started together and awaited with `Promise.all` (Next.js guide). Slow sections are wrapped in `<Suspense>` with skeleton fallbacks; `loading.tsx` handles whole-route streaming.

### 4.2 Authenticated actions (Bearer JWT)

```
Browser Client Component
  → getBackendToken()          (authClient.token(), in-memory cache)
  → apiClient.request()        (Authorization: Bearer <JWT>)
  → Express REST endpoint
  → on 401: force fresh token, retry once; on still-401: signOut + redirect /login
  → on 403/422/409: surface Sonner toast + field errors
  → on success: Sonner success + router.refresh() / cache invalidation
```

Role shown in the UI comes from `useSession()` / server session (which includes `role`, `isVerified` via Better Auth `additionalFields`). Backend re-reads role from DB on every request, so stale client role never grants access.

### 4.3 Payment redirect flow

```
POST /api/payments/initiate → { gatewayPageUrl } → window.location.assign(gatewayPageUrl)
SSLCommerz posts callbacks to EXPRESS (not Next.js)
Browser returns to /payment/success | /payment/fail | /payment/cancel on this client
Client page polls GET /api/orders/:id with Bearer token and shows the server's status
```

The client never handles `val_id`, `verify_sign`, or validation API calls.

## 5. Route protection and roles

- **Optimistic:** `proxy.ts` (Next.js 16 convention; not `middleware.ts`) checks for the presence of a Better Auth session cookie and redirects anonymous users away from `/dashboard/*`. No DB calls in proxy.
- **Secure:** a server-only DAL (`lib/auth/dal.ts`) calls `auth.api.getSession({ headers })` and enforces role per page/action. Layouts are not relied on for security (Next.js guide warns layouts do not re-render on navigation and do not block child segments).
- **Backend enforcement:** all mutations go through the API, where `verifyToken`/`verifyUser`/`verifyBuyer`/`verifyOperator`/`verifyAdmin` and ownership filters run.

Role matrix (UI only):

| Area                  | buyer (`user`) | operator                          | admin      |
| --------------------- | -------------- | --------------------------------- | ---------- |
| Public catalogue      | yes            | yes                               | yes        |
| `/dashboard` overview | yes            | yes                               | yes        |
| Orders / payments     | own            | own batches / related             | all        |
| Batches               | read           | create/manage own (verified only) | manage all |
| Admin section         | no             | no                                | yes        |
| Harvest Assistant     | yes            | no                                | no         |
| Crop CRUD             | no             | no                                | yes        |

**Open question:** how a user becomes an operator. The backend only exposes admin verify/unverify for **existing operators** and no role-change endpoint; the client cannot set `role` during signup. Proposed options for approval: (a) add an admin-only role-change API, (b) admin-created operator invitations, or (c) a separate operator onboarding flow. Do not implement until decided.

## 6. API service architecture

- `lib/api/client.ts`: `request<T>(path, options)` with `baseURL`, JSON serialization, timeout, `ApiError` normalization `{ status, code, message, details }`, and 401 refresh-once hook.
- `lib/api/server.ts`: server-only `publicFetch<T>(path, init)` for anonymous GETs; no token, no secrets.
- `lib/api/endpoints/*.ts`: one module per backend module (`crops`, `batches`, `orders`, `payments`, `ai`, `admin`, `user`). Each function maps to exactly one backend endpoint and returns a typed DTO.
- `lib/api/token.ts`: client-only; caches the JWT in a module variable with a conservative TTL (shorter than the plugin's 15-minute expiry), uses a single in-flight promise to avoid duplicate `authClient.token()` calls, and never writes to `localStorage`.
- No TanStack Query/SWR in the specified stack. If shared browser caching becomes necessary, propose adding one explicitly; until then use server-provided promises + React `use()` and `router.refresh()` after mutations.

## 7. Better Auth integration (corrected to installed packages)

Server (`src/lib/auth.ts`, server-only):

- `betterAuth({ baseURL: process.env.BETTER_AUTH_URL, secret: process.env.BETTER_AUTH_SECRET, emailAndPassword: { enabled: true }, database: mongodbAdapter(db, { client }), user: { additionalFields: ... }, plugins: [jwt({...})] })`
- Adapter import must be `@better-auth/mongo-adapter` (the installed package), not `better-auth/adapters/mongodb` as written in the server's older guidance doc.
- `additionalFields`: `role`, `phone`, `district`, `address`, `farmName`, `isVerified`; `role`/`isVerified` set `input: false` so signup cannot escalate.
- `jwt()` plugin: `definePayload: ({ user }) => ({ id: user.id, email: user.email })`; issuer/audience default to `BETTER_AUTH_URL`; expiry 15m. Run `npx auth generate` after schema changes.

Client (`src/lib/auth-client.ts`):

- `createAuthClient` from `better-auth/react`; `jwtClient()` from `better-auth/client/plugins`; `baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL`.
- `authClient.token()` returns the JWT for the Express API. Verify the exact method name against installed v1.7.30 during Phase 1 (docs confirm `token()`; client plugin source primarily exposes `jwks()`, so this must be validated, not assumed).

## 8. Environment variables

| Variable                      | Scope            | Purpose                                          |
| ----------------------------- | ---------------- | ------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`         | browser + server | Express base URL (`http://localhost:5000/api`)   |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | browser          | Better Auth base URL (`http://localhost:3000`)   |
| `BETTER_AUTH_URL`             | server           | Better Auth baseURL / JWT issuer + audience      |
| `BETTER_AUTH_SECRET`          | server only      | Session/encryption secret; never sent to backend |
| `DB_URL`, `DB_NAME`           | server only      | MongoDB for Better Auth adapter                  |

`AUTH_JWKS_URL` on the server must resolve to `{BETTER_AUTH_URL}/api/auth/jwks`.

## 9. Quality attributes

- **Accessibility:** semantic landmarks, labelled form fields, focus-visible rings, `aria-live` for async status, keyboard-operable dialogs/sheets.
- **Performance:** server-side filtering/pagination, skeleton streaming, `next/image` for remote crop/batch images with configured remote patterns, minimal client bundles.
- **Resilience:** every API view has loading/error/empty states; 5xx shows retry; 401 re-auth flow; 409 shows conflict-specific copy.
- **Observability:** log expected API errors to Sonner; send unexpected errors to a future reporting service; never log tokens.
