# GoFit Women CRM

Internal CRM for the GoFit Women sportswear brand — clients, orders, production
pipeline (cutting → sewing → shipping), warehouse, expenses, analytics, and
staff management. Built from the `GOFIT CRM v3` interactive design prototype
(see `../project`, `../chats` in the repo root for the original design brief).

## Stack

- **Next.js 16** (App Router, Turbopack, Server Components + Server Actions)
- **Prisma 7** + SQLite (via the `better-sqlite3` driver adapter) — swap the
  datasource in `prisma/schema.prisma` for Postgres/MySQL in production
- **NextAuth (Auth.js) v5** — credentials login against the `Employee` table,
  passwords hashed with bcrypt
- **Tailwind CSS v4** — design tokens for the brand palette/fonts live in
  `src/app/globals.css`

## Getting started

```bash
npm install
npx prisma db push      # create the SQLite database from schema.prisma
npx tsx prisma/seed.ts   # seed demo employees, clients, orders, products…
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`.

## Demo logins

Role is determined entirely by the employee record — there's no role picker,
just email + password:

| Role | Email | Password |
|---|---|---|
| Администратор | `owner@gofit.ua` | `gofit2026` |
| Менеджер | `kate@gofit.ua` | `manager14` |
| SMM · реклама | `smm@gofit.ua` | `smm2026` |
| Швея | `oksana@gofit.ua` | `shveya14` |
| Закройщик | `kroy@gofit.ua` | `kroy14` |

New employees (and their logins) are created from the **Сотрудники** section
by an admin.

## Project structure

- `src/app/(dashboard)/*/page.tsx` — one route per section; each is a Server
  Component that fetches data with Prisma and renders a client "screen"
  component for interactivity.
- `src/actions/*.ts` — Server Actions for all mutations (clients, orders,
  production queue, products, funnel, expenses, tasks, staff).
- `src/components/ui/*` — shared design-system primitives (Card, Pill, Chip,
  Modal, buttons, charts).
- `src/lib/business.ts` — workday-based due-date math, status/segment
  styling, formatters.
- `src/lib/achievements.ts` — live computation of seamstress badges
  (top day/week/month/year, no-miss/no-return/no-defect streaks) merged with
  historical `AwardEntry` records.
- `src/lib/roles.ts` — the 5 roles, which sections each can see, and who can
  edit vs. view only.

## Notes

- Money is stored as whole ₴ (hryvnia) integers; the ₴/€/$ switcher in the
  header converts and formats on the fly (`src/lib/currency.ts`).
- Production due dates are computed in **workdays** (Sat/Sun excluded), 14 by
  default from when a seamstress takes an order into work.
- The "Nova Poshta / Ukrposhta API" auto-tracking mentioned in the funnel is
  UI-only — wiring a real carrier API is a follow-up, not implemented here.
