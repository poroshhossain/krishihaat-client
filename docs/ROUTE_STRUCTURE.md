# KrishiHaat Client — Route Structure (Proposed)

> **Status:** Historical design proposal. Implemented routes are defined under `src/app` and wired in `src/lib/navigation.ts` and `src/lib/dashboard-nav.ts`; e.g. `/dashboard/user/orders`, `/dashboard/operator/my-batches`, `/dashboard/operator/add-batch`, `/dashboard/admin/transactions`, `/ai-assistant`. `/dashboard/admin/payments` now redirects to `/dashboard/admin/transactions`.
> Conventions follow the installed Next.js 16 App Router: folders define URL segments, route groups `(group)` are omitted from URLs, `params`/`searchParams` are Promises, and `loading.tsx` / `error.tsx` / `not-found.tsx` are per-segment UI boundaries.

## 1. URL map

| URL                                | Group         | Access            | Purpose                                                       |
| ---------------------------------- | ------------- | ----------------- | ------------------------------------------------------------- |
| `/`                                | `(marketing)` | public            | Home: hero, how it works, featured active crops, open batches |
| `/crops`                           | `(marketing)` | public            | Crop catalogue (active only)                                  |
| `/crops/[id]`                      | `(marketing)` | public            | Crop detail                                                   |
| `/batches`                         | `(marketing)` | public            | Search/filter/sort/paginated open harvests                    |
| `/batches/[id]`                    | `(marketing)` | public            | Batch detail + pre-order CTA                                  |
| `/about`                           | `(marketing)` | public            | Marketplace story **[ASSUMPTION]**                            |
| `/how-it-works`                    | `(marketing)` | public            | Buyer/operator flow explainer **[ASSUMPTION]**                |
| `/login`                           | `(auth)`      | guest             | Better Auth sign-in                                           |
| `/register`                        | `(auth)`      | guest             | Better Auth sign-up (always defaults to buyer)                |
| `/payment/success`                 | `(payment)`   | buyer             | Post-gateway result page; polls order status                  |
| `/payment/fail`                    | `(payment)`   | buyer             | Post-gateway failure page                                     |
| `/payment/cancel`                  | `(payment)`   | buyer             | Post-gateway cancellation page                                |
| `/dashboard`                       | `(dashboard)` | authenticated     | Role-aware landing / redirect                                 |
| `/dashboard/orders`                | `(dashboard)` | buyer             | Own orders (paginated)                                        |
| `/dashboard/payments`              | `(dashboard)` | buyer             | Own payment history (paginated)                               |
| `/dashboard/assistant`             | `(dashboard)` | buyer             | Harvest Assistant chat                                        |
| `/dashboard/profile`               | `(dashboard)` | authenticated     | Own profile update                                            |
| `/dashboard/operator/batches`      | `(dashboard)` | operator          | Own batches                                                   |
| `/dashboard/operator/batches/new`  | `(dashboard)` | verified operator | Create batch form                                             |
| `/dashboard/operator/batches/[id]` | `(dashboard)` | owner operator    | Batch detail/edit/status                                      |
| `/dashboard/operator/orders`       | `(dashboard)` | operator          | Orders on own batches                                         |
| `/dashboard/operator/stats`        | `(dashboard)` | operator          | Sales aggregation                                             |
| `/dashboard/admin/users`           | `(dashboard)` | admin             | User list + operator verification                             |
| `/dashboard/admin/crops`           | `(dashboard)` | admin             | Crop CRUD                                                     |
| `/dashboard/admin/batches`         | `(dashboard)` | admin             | All batches overview                                          |
| `/dashboard/admin/payments`        | `(dashboard)` | admin             | Payment audit                                                 |
| `/dashboard/admin/stats`           | `(dashboard)` | admin             | Counts + revenue chart                                        |

The Harvest Assistant returns `batches[].link = "/batches/{id}"`, so `/batches/[id]` must accept that exact path.

## 2. File tree

```
src/app/
  layout.tsx                       # root: fonts, globals.css, Providers, Toaster
  global-error.tsx                 # client, defines its own <html>/<body>
  not-found.tsx                    # global 404
  loading.tsx                      # optional global fallback
  proxy.ts                         # optimistic redirect for /dashboard/* (cookie only)

  (marketing)/
    layout.tsx                     # SiteHeader + SiteFooter + PublicShell
    page.tsx                       # home
    loading.tsx
    error.tsx                      # client boundary with retry
    crops/
      page.tsx                     # GET /api/crops
      [id]/page.tsx                # GET /api/crops/:id
      [id]/not-found.tsx
    batches/
      page.tsx                     # GET /api/batches with searchParams -> query string
      [id]/page.tsx                # GET /api/batches/:id
      [id]/not-found.tsx
    about/page.tsx                 # [ASSUMPTION]
    how-it-works/page.tsx          # [ASSUMPTION]

  (auth)/
    layout.tsx                     # centered card shell, no public nav
    login/page.tsx                 # client form -> authClient.signIn.email
    register/page.tsx              # client form -> authClient.signUp.email

  (payment)/
    payment/
      layout.tsx                   # minimal result shell
      success/page.tsx             # client: poll GET /api/orders/:id
      fail/page.tsx
      cancel/page.tsx

  (dashboard)/
    dashboard/
      layout.tsx                   # DashboardShell + verified session + role nav
      page.tsx                     # redirects by role (server)
      error.tsx
      loading.tsx
      (buyer)/
        orders/page.tsx
        payments/page.tsx
        assistant/page.tsx
        profile/page.tsx
      operator/
        layout.tsx                 # operator guard (role/isVerified)
        batches/page.tsx
        batches/new/page.tsx
        batches/[id]/page.tsx
        orders/page.tsx
        stats/page.tsx
      admin/
        layout.tsx                 # admin guard
        users/page.tsx
        crops/page.tsx
        batches/page.tsx
        payments/page.tsx
        stats/page.tsx

  api/auth/[...all]/route.ts       # existing Better Auth handler
```

Route groups `(buyer)` and `(payment)` keep URLs clean; `operator`/`admin` are real URL segments because they are user-facing sections.

## 3. Rendering and data ownership per route

| Route kind                   | Rendering                                           | Data source                               |
| ---------------------------- | --------------------------------------------------- | ----------------------------------------- |
| Marketing home/crops/batches | Server Component, `<Suspense>` around data sections | `lib/api/server.ts` → public Express GETs |
| Batch detail                 | Server Component + client PreOrderForm              | server GET + client POST `/api/orders`    |
| Auth pages                   | Client Components                                   | Better Auth client only                   |
| Payment result pages         | Client Components                                   | `GET /api/orders/:id` with Bearer token   |
| Dashboard pages              | Server shell + client data tables/forms             | typed API client with Bearer token        |
| Admin stats                  | Server shell + client chart                         | `GET /api/admin/stats`                    |

## 4. Navigation rules

- `proxy.ts` performs only an optimistic cookie presence check for `/dashboard/:path*`; it must not query MongoDB.
- Each dashboard page calls the DAL (`verifySession`) so authorization is checked close to the data. Layouts never are the only guard.
- After sign-in, route to `/dashboard`; `/dashboard/page.tsx` redirects to the role's landing section.
- After sign-out, clear the in-memory JWT cache and redirect to `/login`.
- Public `/batches` filters are encoded in the URL (`?search=&category=&district=&sort=&page=`) so they are shareable and server-rendered; filter controls are Client Components that update `searchParams` via `router.replace`.

## 5. Next.js 16 specifics to honour

- `params` and `searchParams` are Promises: `const { id } = await props.params`.
- Use global `PageProps<'/batches/[id]'>` / `LayoutProps<'/dashboard'>` helpers where useful.
- `error.tsx` must be a Client Component; `global-error.tsx` must include its own `<html>` and `<body>`.
- Use `notFound()` in Server Components when the backend returns 404.
- Do not read session in a layout and assume it re-runs on navigation; check in pages/DAL.
