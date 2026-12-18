# KrishiHaat Client

Next.js frontend for **KrishiHaat**, a Bangladesh-focused agricultural pre-order marketplace. This repository is separate from `krishihaat-server`; all data comes from its REST API.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui · Motion · Better Auth · React Hook Form · Zod · Sonner · Lucide React.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

| Variable                      | Scope  | Purpose                                                  |
| ----------------------------- | ------ | -------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`         | public | Express API base URL, e.g. `http://localhost:5000/api`   |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | public | Better Auth base URL (`http://localhost:3000`)           |
| `BETTER_AUTH_URL`             | server | Better Auth baseURL / JWT issuer + audience              |
| `BETTER_AUTH_SECRET`          | server | Session/encryption secret — never exposed to the browser |
| `DB_URL`, `DB_NAME`           | server | MongoDB used by the Better Auth adapter                  |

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
    api/auth/      # Better Auth handler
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
