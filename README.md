# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Bangladesh-focused farm-to-home harvest pre-order marketplace. This repository is separate from `krishihaat-server`; all data comes from its REST API.

- **Live site:** https://krishihaat.vercel.app
- **Purpose:** verified grower groups publish upcoming harvest batches; buyers pre-order kilograms and pay online before the harvest is picked; admins manage crops, operator verification and analytics.
- **AI:** *KrishiHaat Harvest Assistant* (`/ai-assistant`) — Gemini-powered, grounded in real open batches from MongoDB. Buyers describe the crop, district or quantity they need and receive recommendations linking to actual batches.

### Development test accounts (seeded locally)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `poroshdevhub@gmail.com` | `ASDasd123@` |
| Verified operator | `operator1@krishihaat.test` | `ASDasd123@` |
| Verified operator | `operator2@krishihaat.test` | `ASDasd123@` |
| Buyer | `buyer1@krishihaat.test` | `ASDasd123@` |

### Key features

- **Public marketplace:** animated hero, 6 latest in-stock harvests, 4-step how-it-works, about page, server-side search/category/district filtering, sorting and 9-per-page pagination on `/batches` (all URL-backed), sold-out badges, batch detail with live availability progress bar and operator summary.
- **Authentication:** Better Auth sign-up/sign-in (email + Google), 64-district dropdown, password rules, operator farm name, post-login redirect to the requested page, role-aware navbar dropdown and dashboard guards.
- **Buyer dashboard:** aggregate stats, status-filtered orders, payment history and profile editing with immediate navbar refresh.
- **Operator dashboard:** verification banner, add/edit/delete batches, confirmation modals, status transitions (open → dispatched → delivered, or cancel with refund pending) and per-batch buyer list with summary.
- **Admin dashboard:** aggregation-backed analytics and revenue chart, crop CRUD, user verification, all-batch listing and transaction history with total valid revenue.
- **Checkout & feedback:** server-priced BDT orders, Stripe Checkout with success/cancel/fail pages, Sonner toasts, loading skeletons, empty states and a farm-themed 404 page.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui (Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge`) · Motion (`motion`) · Better Auth (`better-auth`) · React Hook Form · Zod · Sonner · Lucide React. The admin revenue chart is a dependency-free CSS/SVG component built on brand tokens.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

| Variable                   | Scope  | Purpose                                                |
| -------------------------- | ------ | ------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`      | public | Express API base URL, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_AUTH_URL`     | public | Express server hosting Better Auth, e.g. `http://localhost:5000` |
| `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED` | public | Set `true` only when Google OAuth is configured on the server; shows the real Google button |

### Vercel deployment

Set these in **Vercel → Project Settings → Environment Variables** (see `.env.production.example`):

```env
NEXT_PUBLIC_API_URL=https://<your-backend>.vercel.app/api
NEXT_PUBLIC_AUTH_URL=https://<your-backend>.vercel.app
NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=false
```

On the backend, set `CORS_ORIGINS` to the deployed frontend origin (e.g. `https://krishihaat-client-iota.vercel.app`), `CLIENT_URL`/`FRONTEND_URL` to the same origin, and `AUTH_BASE_URL` to the deployed backend origin (`https://krishihaat-server-tau.vercel.app`). `CORS_ORIGINS` also registers the frontend as a Better Auth trusted origin.

**Why `/api/auth/*` is proxied:** `vercel.app` is on the Public Suffix List, so two separate `*.vercel.app` deployments are *cross-site*. A `SameSite=Lax` session cookie set directly by the backend would not be sent by the browser on subsequent requests. `next.config.ts` rewrites `/api/auth/:path*` to `NEXT_PUBLIC_AUTH_URL/api/auth/:path*`, so Better Auth's `Set-Cookie` is scoped to the frontend origin (first-party) while REST API calls still go directly to `NEXT_PUBLIC_API_URL`. If an HTTPS deployment is missing these variables, the browser shows an explicit configuration error instead of a misleading "Network error".

Server-only secrets (`BETTER_AUTH_SECRET`, `MONGO_URI`, `DB_NAME`, `GOOGLE_*`, `STRIPE_*`, `GEMINI_API_KEY`) live in `krishihaat-server/.env`. The Gemini key is never sent to the browser. This app hosts no auth endpoints.

## Scripts

| Script                            | Purpose                |
| --------------------------------- | ---------------------- |
| `npm run dev`                     | Development server     |
| `npm run typecheck`               | `tsc --noEmit`         |
| `npm run lint`                    | ESLint                 |
| `npm run format` / `format:check` | Prettier               |
| `npm run build`                   | Production build       |
| `npm start`                       | Serve production build |

## Structure

```
src/
  app/
    (public)/      # marketing, crops, harvest listings
    (auth)/        # login, register
    dashboard/     # role-based dashboards
    payment/       # gateway return pages
  components/
    ui/            # shadcn/ui primitives
    shared/        # loading, error, empty states
    layout/        # site and dashboard shells
    forms/ batches/ dashboard/
  hooks/
  lib/             # Better Auth config, env, utilities
  services/        # typed API client
  types/ constants/
```

Custom route states live at `src/app/loading.tsx`, `src/app/error.tsx` and `src/app/not-found.tsx`. Sonner's `Toaster` is mounted in the root layout.

## Architecture documents

See `docs/FRONTEND_ARCHITECTURE.md`, `ROUTE_STRUCTURE.md`, `COMPONENT_STRUCTURE.md`, `API_INTEGRATION.md`, `UI_DESIGN_SYSTEM.md` and `FRONTEND_ROADMAP.md`.

No backend code, mock data fixtures, or monorepo structure belongs in this repository.
