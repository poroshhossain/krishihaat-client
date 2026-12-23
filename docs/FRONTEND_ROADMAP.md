# KrishiHaat Client — Frontend Roadmap (Proposed)

> **Status:** For review. No application code was written in this phase.
> Work stops after each phase for review. Do not begin frontend implementation until the architecture is approved.

## Phase 0 — Architecture and contracts (current)

**Deliverable:** six design documents in `docs/`.
**Gate:** owner approves architecture and answers open questions below.

### Open decisions required before Phase 1

1. **Assignment 10 document** was not found; confirm whether these designs match it.
2. **Operator onboarding:** the backend has no role-change endpoint and signup cannot set `role`. Decide admin role-change API vs invitation flow vs separate onboarding.
3. **Better Auth token method:** docs say `authClient.token()`, installed `jwtClient` source primarily exposes `jwks()`. Validate the exact method in v1.7.30 during Phase 1.
4. **Payment result pages:** confirm how `orderId` is passed to `/payment/success|fail|cancel` (query param vs server session).
5. **Client test strategy:** no test script exists. Decide whether to add Vitest + React Testing Library or rely on typecheck/lint/build plus manual API smoke tests.

## Phase 1 — Foundation

**Dependencies to add:** `zod`, `react-hook-form`, `@hookform/resolvers`, `motion`, `sonner`, `lucide-react`; initialise shadcn/ui (`button`, `card`, `input`, `label`, `form`, `select`, `badge`, `dialog`, `sheet`, `table`, `skeleton`, `toaster`, etc.).

**Work:**

- Tailwind v4 theme tokens in `src/app/globals.css`; root layout metadata, providers, Sonner `Toaster`.
- Correct `src/lib/auth.ts` (server-only; `@better-auth/mongo-adapter`; `jwt()` plugin; `additionalFields`; env-based baseURL/secret) and `src/lib/auth-client.ts` (`better-auth/react`, `jwtClient()`).
- `src/lib/api/{client,server,token}.ts`, `src/types/api.ts`, typed endpoint stubs.
- `proxy.ts` optimistic route guard and server-only DAL (`verifySession`, role helpers).
- Add `typecheck` script; verify `npm run lint`, `npm run typecheck`, `npm run build`.

**Gate:** public/auth shells render; a protected route redirects anonymous users; a signed-in test user can obtain a JWT and call `GET /api/users/me`.

## Phase 2 — Public website

**Routes:** `/`, `/crops`, `/crops/[id]`, `/batches`, `/batches/[id]` (+ `loading.tsx`, `error.tsx`, `not-found.tsx`). Optional `/about`, `/how-it-works` if approved.

**Work:**

- `SiteHeader`, `SiteFooter`, `PublicShell`, `MobileNav`.
- Server-side public fetches; `/api/batches` query params driven by URL `searchParams`; `FilterBar`/`SortSelect`/`Pagination`.
- `CropCard`, `BatchCard`, `BatchDetail`, skeleton/empty/error states.
- `next/image` remote patterns configured for backend image URLs.

**Gate:** all public data comes from the Express API; no hardcoded crop/batch fixtures; filters/pagination change the URL and server results; mobile layout verified.

## Phase 3 — Authentication pages and payment results

**Routes:** `/login`, `/register`, `/payment/success`, `/payment/fail`, `/payment/cancel`.

**Work:**

- React Hook Form + Zod forms; Better Auth sign-in/sign-up; Sonner feedback; role-aware post-login redirect.
- Logout button clears JWT cache and signs out.
- Payment result pages poll `GET /api/orders/:id` with Bearer token and show server status.

**Gate:** register/login/logout work end-to-end; registration cannot create admin; invalid credentials/validation render inline errors; anonymous access to `/dashboard/*` redirects.

## Phase 4 — Buyer dashboard

**Routes:** `/dashboard`, `/dashboard/orders`, `/dashboard/payments`, `/dashboard/profile`, `/dashboard/assistant`.

**Work:**

- `DashboardShell`, sidebar, topbar; DAL role checks per page.
- Pre-order form: quantity + delivery details only; POST `/api/orders`; display server-computed total.
- Pay-now: POST `/api/payments/checkout-session`, redirect to Stripe Checkout.
- Orders/payments paginated tables with status timeline/badges.
- Harvest Assistant chat with prompt length counter, loading/error/empty replies, real batch links.

**Gate:** buyer cannot see another buyer's data (backend-enforced); no client-side money calculation; assistant errors render friendly states.

## Phase 5 — Operator dashboard

**Routes:** `/dashboard/operator/*`.

**Work:** verified-operator guard; batch create/edit forms mirroring backend Zod rules; status transition control limited to allowed transitions; batch order queue with pagination; operator stats cards/chart.

**Gate:** unverified operators cannot create/manage batches (UI and backend); ownership enforced by backend; status controls only offer legal transitions.

## Phase 6 — Admin dashboard

**Routes:** `/dashboard/admin/*`.

**Work:** verification queue with `PATCH /admin/users/:id/verify` (confirm dialog + unverify); crop CRUD; admin batch/payment tables with status filters; stats page with VALID-only revenue and one chart dataset.

**Gate:** admin-only routes reject non-admins; no auth secrets in rendered payloads; revenue figure matches backend `totalValidRevenue`.

## Phase 7 — QA and deployment readiness

- Responsive audit at 375 / 768 / 1280 / 1920 widths.
- Accessibility pass (keyboard nav, labels, focus, ARIA, contrast).
- Error-code copy review against backend `code` values.
- Performance: route-level Suspense, image optimisation, bundle inspection.
- Run `npm run lint`, `npm run typecheck`, `npm run build`; manual smoke test against seeded backend.
- Update README with installation, env vars, scripts and deployment notes.

## Definition of done (every phase)

- No backend code, no monorepo, no duplicated business logic.
- All data from REST APIs (seeded backend data is acceptable dev data).
- Strict TypeScript; lint and build green.
- Loading/error/empty states present for every data view.
- Documentation updated in the same phase.
- Ambiguities resolved with the owner rather than guessed.
