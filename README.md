# KrishiHaat Client — Production Frontend

> **Live site:** https://krishihaat-client-iota.vercel.app  
> **Live backend:** https://krishihaat-server-tau.vercel.app  
> **AI:** *KrishiHaat Harvest Assistant* (`/ai-assistant`) — Gemini-powered, grounded in real open MongoDB batches.

Next.js 16 (App Router) frontend for **KrishiHaat**, a Bangladesh farm-to-home harvest pre-order marketplace. Verified grower groups publish upcoming harvest batches, buyers pre-order kilograms and pay in BDT via Stripe, and admins manage crops, verification and analytics. This repo is separate from `krishihaat-server`; all data comes from its REST API and Better Auth endpoints.

---

## 1. Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui (Radix primitives, `class-variance-authority`, `clsx`, `tailwind-merge`) · Motion (`motion`) · Better Auth (`better-auth`) · React Hook Form · Zod · Sonner · Lucide React.

The admin revenue chart is a dependency-free CSS/SVG component built on brand tokens. No server secrets or Gemini keys exist in this repository.

---

## 2. Features

- **Public marketplace:** animated hero, 6 latest in-stock harvests, 4-step how-it-works, `/crops` catalogue with URL-backed category filter, `/batches` with modern sticky filter sidebar / mobile drawer, server-side search/category/district/in-stock/sort and 9-per-page URL pagination, sold-out badges, batch detail with availability progress bar and operator summary.
- **Authentication:** Better Auth email/password sign-up & sign-in (Google button hidden by default via `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=false`), 64-district dropdown, password rules, operator farm name, post-login redirect to requested page or role dashboard, role-aware navbar dropdown, server-side dashboard guards and unified logout.
- **Buyer dashboard:** aggregation stats, status-filtered orders, payment history, profile edit with immediate navbar refresh.
- **Operator dashboard:** verification banner, add/edit/delete batches with confirmation modals, status transitions (open → dispatched → delivered, or cancel → `refund_pending`), paginated "My Batches", per-batch buyer list with summary.
- **Admin dashboard:** aggregation stats + revenue chart, crop CRUD, user role/verification management, all-batch listing, transaction history with total valid revenue.
- **Checkout & feedback:** server-priced BDT Stripe Checkout (success/cancel/fail pages), typed API/network error classification, Sonner toasts, loading skeletons, empty states, retry buttons and a farm-themed 404 page.

---

## 3. Local development

```bash
npm install
cp .env.example .env.local    # local backend URLs (see §4)
npm run dev                   # http://localhost:3000
```

Start `krishihaat-server` on port `5000` (`npm run dev` or `npm start`) so `/api/auth/*` rewrites and REST calls can reach it. Use `http://127.0.0.1:5000` for `NEXT_PUBLIC_AUTH_URL` locally to avoid Node's IPv6 `::1` resolution on Windows.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (includes Next.js rules) |
| `npm run format` / `format:check` | Prettier |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run test:auth` | Auth smoke script (`scripts/test-auth.mjs`) |

---

## 4. Environment variables

Client variables are `NEXT_PUBLIC_*` only — they are embedded in the browser bundle. Never put `BETTER_AUTH_SECRET`, `MONGO_URI`, `STRIPE_*` or `GEMINI_API_KEY` here. See `.env.example` and `.env.production.example`.

| Variable | Local | Production (`krishihaat-client-iota.vercel.app`) |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | `https://krishihaat-server-tau.vercel.app/api` |
| `NEXT_PUBLIC_AUTH_URL` | `http://127.0.0.1:5000` | `https://krishihaat-server-tau.vercel.app` |
| `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED` | `false` | `false` (Google OAuth intentionally disabled) |

`NEXT_PUBLIC_AUTH_URL` must be available at **build time** for `next.config.ts` rewrites. On HTTPS deployments missing or localhost-valued URLs, `apiRequest` throws an explicit configuration error instead of a misleading "Network error".

### Local development test accounts (seed only — never use in production)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `poroshdevhub@gmail.com` | `ASDasd123@` |
| Verified operator | `operator1@krishihaat.test`, `operator2@krishihaat.test` | `ASDasd123@` |
| Buyer | `buyer1@krishihaat.test` | `ASDasd123@` |

---

## 5. Production deployment (Vercel)

1. Import this repository in Vercel (Next.js preset auto-detected).
2. Set the production variables from §4 in **Vercel → Project Settings → Environment Variables** for Production (and Preview/Development as needed).
3. On the backend project set `CORS_ORIGINS=https://krishihaat-client-iota.vercel.app`, `CLIENT_URL`/`FRONTEND_URL=https://krishihaat-client-iota.vercel.app`, `AUTH_BASE_URL=https://krishihaat-server-tau.vercel.app`, and deployed `STRIPE_SUCCESS_URL` / `STRIPE_CANCEL_URL`. `CORS_ORIGINS` also registers the frontend as a Better Auth trusted origin.
4. Deploy. `next.config.ts` fails fast if `NEXT_PUBLIC_AUTH_URL` is missing in production.

### Why `/api/auth/*` is proxied (critical)

`vercel.app` is on the Public Suffix List, so `krishihaat-client-iota.vercel.app` and `krishihaat-server-tau.vercel.app` are **cross-site** for cookies. A `SameSite=Lax` session cookie set directly by the backend is not sent by browsers across those domains, causing a login redirect loop.

`next.config.ts` rewrites `/api/auth/:path*` → `${NEXT_PUBLIC_AUTH_URL}/api/auth/:path*` and `src/lib/auth-client.ts` uses `${window.location.origin}/api/auth` in the browser. Better Auth's `Set-Cookie` (`__Secure-krishihaat.session_token; HttpOnly; Secure; SameSite=Lax`) is therefore scoped to the **frontend origin** (first-party), while REST API calls still go directly to `NEXT_PUBLIC_API_URL` with `Authorization: Bearer <JWT>` and CORS credentials. `proxy.ts` recognises the `krishihaat.session_token` / `__Secure-krishihaat.session_token` cookies (plus legacy `better-auth.*` names) for optimistic dashboard redirects; server-side `getServerSession()` forwards the cookie to the backend.

Do **not** set `AUTH_COOKIE_DOMAIN` or `crossSubDomainCookies` for unrelated `vercel.app` deployments.

### Production verification checklist

- `GET https://krishihaat-server-tau.vercel.app/api/health` → `200`
- DevTools → Application → Cookies on `https://krishihaat-client-iota.vercel.app`: `__Secure-krishihaat.session_token` present on the frontend origin after login
- Valid login → redirects to `/dashboard` (role-specific home); refresh keeps session; direct `/dashboard` works
- Logout → `/login`, old cookie invalidated; login after logout works
- Invalid credentials → error toast, no redirect
- Unauthenticated `/dashboard` → `/login?redirect=%2Fdashboard`
- `/ai-assistant` returns real batch recommendations with clickable `/batches/<id>` links
- Stripe Checkout success/cancel flows return to deployed frontend URLs

---

## 6. Project structure

```
src/
  app/
    layout.tsx, globals.css, proxy.ts, loading.tsx, error.tsx, not-found.tsx
    (public)/       # home, /crops, /batches, /batches/[id], /about, /ai-assistant
    (login)/        # /login + layout (responsive split-screen)
    (register)/     # /register + layout
    payment/        # /payment/success, cancel, fail
    dashboard/      # role-scoped layouts and pages + profile
  components/
    ai/ batches/ dashboard/ forms/ layout/ marketing/ operator/ shared/ ui/
  hooks/            # useAuthorization, useDashboardData
  lib/              # env, auth-client, auth-utils, auth-errors, sign-out, server-auth, dashboard-access
  services/         # typed API client (api.ts), ai.ts, batches.ts, dashboard.ts
  types/ constants/
```

Custom states live at `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`; Sonner's `Toaster` is mounted in the root layout. `next.config.ts` configures image `remotePatterns` (HTTPS hosts + local backend) and the `/api/auth/*` rewrite.

## 7. Architecture documents

`docs/FRONTEND_ARCHITECTURE.md` · `ROUTE_STRUCTURE.md` (historical proposal) · `COMPONENT_STRUCTURE.md` · `API_INTEGRATION.md` · `UI_DESIGN_SYSTEM.md` · `FRONTEND_ROADMAP.md`.

No backend code, mock AI responses, or monorepo structure belongs in this repository.
