# KrishiHaat Client — UI Design System (Proposed)

> **Status:** Implemented component library; page composition remains for later phases.
> Stack: Tailwind CSS 4, shadcn/ui, Motion, Lucide React, Sonner, Geist fonts.

## Implemented inventory

- **Theme:** `src/app/globals.css` — forest-green primary, warm-cream background, harvest-amber accent, light/dark tokens, `card-shadow` utility.
- **shadcn primitives:** `components/ui/{button,input,badge,card,dialog,sheet,dropdown-menu,avatar,select,separator,table,skeleton,sonner}.tsx`.
- **Layout:** `components/layout/{logo,navbar,site-header,site-footer,responsive-sidebar}.tsx`.
- **Shared:** `components/shared/{container,section-heading,breadcrumbs,status-badge,pagination,search-input,filter-controls,data-table,confirm-dialog,avatar-dropdown,empty-state,loading,error-state,error-message,payment-result}.tsx`.
- **Domain cards:** `components/batches/{batch-card,crop-card}.tsx` — equal-height cards, consistent `aspect-[4/3]` images, Motion hover.
- **Utilities:** `lib/format.ts` (BDT/date formatting).

## 1. Product personality

KrishiHaat is a trustworthy agricultural marketplace: warm, earthy, plain-spoken and reassuring. The UI should feel like a modern marketplace, not a farming simulator or a corporate admin tool.

Keywords: **fresh, local, transparent, dependable, human**.

## 2. Colour tokens (Tailwind v4 `@theme` in `globals.css`)

| Token                        | Value (proposed)          | Usage                             |
| ---------------------------- | ------------------------- | --------------------------------- |
| `--color-primary`            | deep leaf green `#166534` | CTAs, active nav, focus rings     |
| `--color-primary-foreground` | white                     | text on primary                   |
| `--color-accent`             | harvest amber `#d97706`   | badges, highlights, price accents |
| `--color-surface`            | `#ffffff` / `#f8fafc`     | cards, alternating sections       |
| `--color-foreground`         | `#0f172a`                 | body text                         |
| `--color-muted`              | `#64748b`                 | secondary text                    |
| `--color-border`             | `#e2e8f0`                 | dividers, inputs                  |
| `--color-success`            | `#15803d`                 | confirmed/paid/delivered          |
| `--color-warning`            | `#b45309`                 | pending/refund_pending            |
| `--color-danger`             | `#b91c1c`                 | failed/cancelled/error            |

Support light-first with optional dark-mode mapping kept in `@media (prefers-color-scheme: dark)` (already scaffolded). Never hardcode hex in components; use tokens.

## 3. Typography and spacing

- Font: Geist Sans (variable `--font-geist-sans`); Geist Mono for numbers/IDs.
- Scale: `text-sm` for metadata, `text-base` body, `text-lg`/`text-xl` card titles, `text-3xl`/`text-4xl` hero.
- Spacing: Tailwind 4pt scale; card padding 4–6, section padding 12–24.
- Radii: `rounded-lg` cards, `rounded-xl` hero/feature panels, `rounded-full` badges/avatars.
- Shadows: subtle `shadow-sm` at rest, `shadow-md` on hover; no heavy drop shadows.

## 4. Layout grid

- Container: `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`.
- Public catalogue: 1 column mobile, 2 `sm`, 3 `lg`, 4 `xl`.
- Batch detail: single column with sticky order CTA on mobile; two columns `lg` (gallery left, order panel right).
- Dashboard: fixed sidebar `lg+`, `Sheet` drawer below `lg`; content max width without stretching tables.
- Tables: card transformation below `md`; horizontal scroll otherwise with sticky first column where useful.

## 5. Component conventions

- **Cards:** `Card` with `CardHeader`, `CardContent`, `CardFooter`; image uses `aspect-[4/3]` with `next/image`.
- **Badges:** `StatusBadge` maps backend status to semantic colour + text; never colour-only.
- **Buttons:** primary for the single main action per view; outline/ghost for secondary; destructive only behind `ConfirmDialog`.
- **Forms:** `FormField` + `Label` + `Input`/`Select` + inline field errors + disabled submit while pending.
- **Toasts:** Sonner `Toaster` in root layout; success/error/warning variants; no toast for expected inline form errors.
- **Skeletons:** match the final layout shape (card grid skeleton, table skeleton, stat skeleton).
- **Icons:** Lucide only, sized `h-4 w-4` inline / `h-5 w-5` standalone, always with accessible labels when interactive.

## 6. Motion (Motion library)

- Subtle, respectful animation: card grid stagger on first paint; modal/dialog fade+scale; accordion height; toast slide-in.
- Durations 150–250ms, easing ease-out; never animate essential status changes alone.
- Respect `prefers-reduced-motion` by disabling transforms/transitions.

## 7. States

| State                  | Treatment                                                                      |
| ---------------------- | ------------------------------------------------------------------------------ |
| Loading                | `loading.tsx` skeleton per route + `<Suspense>` around slow server sections    |
| Empty list             | `EmptyState` with icon, explanatory copy and CTA (e.g. "Browse open harvests") |
| Expected error         | Inline `ErrorState` with `code`-specific copy and retry                        |
| Unexpected error       | `error.tsx` boundary with retry; `global-error.tsx` fallback                   |
| 404                    | `not-found.tsx` per dynamic segment + global 404                               |
| Offline/failed request | Banner/toast with retry; preserve form values                                  |
| Success mutation       | Sonner success toast + `router.refresh()`                                      |

## 8. Accessibility

- Semantic landmarks; one `<h1>` per page; headings not skipped.
- Every input has a visible label; errors associated via `aria-describedby` and announced via `aria-live`.
- Focus-visible ring uses primary token; dialogs/sheets trap focus and restore on close.
- Contrast ≥ 4.5:1 for text; status text always readable without colour.
- Keyboard-operable filters, pagination, tables with action menus.
- Decorative images `alt=""`; content images describe crop/batch.

## 9. Page-level visual direction

- **Home:** full-width hero with clear "pre-order before harvest" message, CTA to `/batches`, three value props, featured crops, featured open batches, assistant teaser linking to `/dashboard/assistant` (guest sees login prompt).
- **Catalogue:** filter bar above grid; active crops only; category chips; sort select on batches.
- **Batch detail:** large image, farm/district meta, price/kg, available kg, min order, harvest date, transparent order summary button that shows server-computed total after submit.
- **Auth:** calm split-screen card; no marketing noise; inline validation; password visibility toggle.
- **Buyer dashboard:** order status timeline, quick "ask assistant" entry, payment history, profile.
- **Operator dashboard:** batch table with status badges, create-batch form, order queue, simple stat cards + revenue chart.
- **Admin dashboard:** dense tables with filters, verification queue with confirm toggle, stat cards + one revenue chart.

## 10. Non-goals

- No client-side price/stock calculation or status mutation logic.
- No custom design system outside Tailwind tokens + shadcn primitives.
- No heavy animation or decorative illustrations that delay content.
