# KrishiHaat Client — Component Structure (Proposed)

> **Status:** For review. No components were created in this phase.
> Conventions: Server Components by default; add `"use client"` only to interactive leaves. shadcn/ui primitives live in `components/ui` and are not modified directly — feature components compose them.

## 1. Folder layout

```
src/components/
  ui/            # generated shadcn/ui primitives (button, card, input, dialog, ...)
  layout/        # site/dashboard shells, headers, footers, sidebars
  shared/        # cross-cutting state and utility components
  features/
    crops/
    batches/
    orders/
    payments/
    assistant/
    admin/
    auth/
```

Domain components stay in `features/<domain>`; only genuinely reusable pieces go in `shared`.

## 2. Primitive layer (`components/ui`)

Installed via shadcn/ui CLI in Phase 1 (none exist yet). Initial set:

`button`, `card`, `input`, `label`, `textarea`, `select`, `checkbox`, `radio-group`, `form`, `badge`, `dialog`, `sheet`, `dropdown-menu`, `tabs`, `table`, `separator`, `skeleton`, `alert`, `avatar`, `progress`, `sonner` (Toaster), `tooltip`.

Rules:

- Generated files are committed; edits happen through shadcn CLI where possible.
- All variants derive from the design tokens in `globals.css`, not inline hex values.
- Every interactive primitive is keyboard accessible with visible focus rings.

## 3. Layout components

| Component          | Type                             | Responsibility                                                        |
| ------------------ | -------------------------------- | --------------------------------------------------------------------- |
| `SiteHeader`       | server + client `MobileNav` leaf | Logo, public nav (Home, Crops, Harvests, About), auth CTA / user menu |
| `SiteFooter`       | server                           | Links, contact/address placeholders, copyright                        |
| `PublicShell`      | server                           | Composes header/footer around marketing pages                         |
| `DashboardShell`   | server                           | Sidebar + topbar + content slot; receives role/session props          |
| `DashboardSidebar` | client                           | Role-filtered nav links, collapsible on mobile via `Sheet`            |
| `DashboardTopbar`  | client                           | Search trigger, notifications placeholder, user dropdown              |
| `AuthShell`        | server                           | Split-screen card wrapper for login/register                          |

## 4. Shared components

| Component         | States / notes                                                        |
| ----------------- | --------------------------------------------------------------------- |
| `EmptyState`      | icon (Lucide), title, description, optional CTA                       |
| `ErrorState`      | expected API error (`code`-based copy), retry button                  |
| `LoadingSkeleton` | `BatchCardSkeleton`, `TableSkeleton`, `StatCardSkeleton` variants     |
| `Pagination`      | current page, totalPages, `onPageChange`; disabled edges              |
| `FilterBar`       | wraps search input, category/district selects, sort select, clear-all |
| `SortSelect`      | `price-asc`, `price-desc`, `harvest-asc` labels                       |
| `StatusBadge`     | maps batch/order/payment status to token colours                      |
| `ConfirmDialog`   | destructive/irreversible actions (cancel batch, deactivate crop)      |
| `Money`           | BDT formatting (server-provided numeric value only)                   |
| `DateLabel`       | ISO → locale date display                                             |
| `ImageFrame`      | `next/image` wrapper with fixed aspect ratio + fallback               |

## 5. Feature components

### Crops

- `CropCard` — image, name, category badge, season, active badge.
- `CropGrid` — responsive grid of `CropCard` + empty/skeleton states.
- `CropForm` — React Hook Form + Zod (admin create/edit, isActive toggle).
- `CropTable` — admin list with inline activate/deactivate and delete confirm.

### Batches

- `BatchFilters` — client component syncing URL `searchParams`.
- `BatchCard` — title, crop, district, harvest date, price/kg, available kg, status, link.
- `BatchGrid` / `BatchList` — response `{ batches, total, page, totalPages }`.
- `BatchDetail` — server-rendered snapshot + availability.
- `PreOrderForm` — client form: quantity only (plus delivery fields); calls `POST /api/orders`; shows server-computed total preview **read-only** after response; never computes price locally.
- `BatchStatusControl` — operator/admin status transitions with allowed options only.
- `BatchForm` — create/edit with Zod schema mirroring backend (server owns snapshots).

### Orders

- `OrderCard` / `OrderTable` — buyer and operator variants.
- `OrderStatusTimeline` — pending → confirmed → dispatched → delivered (or failed/cancelled/refund_pending).
- `OrderSummary` — read-only amounts returned by the API.
- `PayNowButton` — calls `POST /api/payments/checkout-session`, then redirects to `checkoutUrl`.

### Payments

- `PaymentStatusBadge`, `PaymentHistoryTable`, `PaymentResultPanel` (polls order for success/fail/cancel pages).

### Assistant

- `AssistantChat` — message input (3–500 chars, counter), submit, loading bubble.
- `AssistantAnswer` — renders `answer` safely as text.
- `AssistantBatchList` — maps `batches[].id/link` to `BatchCard` links; no client-side filtering of AI results.

### Admin

- `StatCard`, `RevenueChart` (client chart using the single dataset from `GET /api/admin/stats`).
- `VerificationQueueTable` — `isVerified` toggles via `PATCH /api/admin/users/:id/verify`.
- `AdminBatchTable`, `AdminPaymentTable` — status filters, read-only.

### Auth

- `LoginForm`, `RegisterForm` — React Hook Form + Zod, Better Auth client methods, Sonner feedback, redirect by role.
- `LogoutButton` — signOut + clear JWT cache.

## 6. Composition patterns

1. **Server data → client island:** server page fetches DTO, passes only needed serializable fields into client component.
2. **URL as filter state:** list pages read `searchParams` on the server; client filter controls push new URLs; no duplicated filter state.
3. **Forms:** `FormProvider` + `zodResolver`; field errors from Zod; server `VALIDATION_ERROR.details` mapped back to fields by path.
4. **Mutations:** client calls typed endpoint → Sonner toast → `router.refresh()` to re-run server reads; no local optimistic price/stock maths.
5. **States:** every data component renders `loading`, `error`, `empty`, and `success` branches explicitly.

## 7. Accessibility and responsive rules

- One `<h1>` per page; logical heading order; landmark regions (`header`, `nav`, `main`, `footer`).
- Tables become card lists below `md` or scroll horizontally with a caption.
- Dialogs trap focus and return focus to trigger; `Esc` closes.
- Status is conveyed by text + colour, never colour alone.
- Touch targets ≥ 44px; sticky mobile CTA for pre-order on batch detail.
