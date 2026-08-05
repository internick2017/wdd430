# W03 Team: Project & Code Review Reports - Canvas Submission (Nick Granados)

> **How to use this file:** Everything below is written to be pasted straight into
> the Canvas text-entry box. Only the two `[[CONFIRM: ...]]` items in the Team
> Meeting Summary still need your check (they are pre-filled with the most likely
> answer). Everything else is pulled from the team's real repo, spec, board, and
> `copilot-instructions.md`. Delete this quoted note, and remember the screenshot
> has to be inserted as an image in the Canvas editor. Delete the final checklist
> block too before submitting.

---

## 1. Team Meeting Summary

**Project:** PriceRight & QuoteEasy - a web app for self-employed professionals and micro-entrepreneurs to price their work, manage orders from quote to delivery, share public quote pages, and track cash flow.

**Meeting:** Thursday, July 16, 2026, 22:00 BRT (Friday 01:00 UTC), over Microsoft Teams.

**Team members present:** Nick Granados and Rodrigo Serdotte Freitas. Our third teammate, Osamagumwende "Sunny" Idahosa-Sunny, contributes asynchronously through the repository and the Team 15 Teams channel (they have their Week 04 issue assigned and are actively committing), coordinating outside the live meeting time.

**Team leader this week:** Nick Granados.

**Major decisions made:**

- **Moved from planning to building.** The team reviewed the Week 02 specification, confirmed scope, and split the MVP into per-person foundation work for Week 04.
- **Local environment running for everyone.** Each member cloned the repository and got it running locally, and the team practiced the full branch, commit, push, pull-request, review, and merge workflow.
- **Tech stack locked in:** Next.js 16 (App Router) with React 19, TypeScript in strict mode, Tailwind CSS v4, shadcn/ui for UI primitives, and Supabase (PostgreSQL database plus Supabase Auth). Package manager is yarn.
- **Component architecture agreed.** MVP routes: auth, pricing, orders dashboard, a public quote page, and a finance dashboard. Shared reusable components include `Header`, `Footer`, `StatusBadge`, `OrderCard`, `OrderForm`, `PricingSheetForm`, `PriceSummary`, `QuoteView`, and `StatCard`.
- **Data model agreed** (six Supabase tables - see Section 3).
- **Design system agreed** (brand palette, typography, spacing - see Section 3), documented directly in the repo's `.github/copilot-instructions.md` so the team's AI suggestions stay project-aware.
- **Project board expanded** to eight scoped issues, one per user story, with a Week 04 milestone holding the three highest-priority MVP issues.
- **Workflow rules:** `main`/`master` is integrated through reviewed pull requests; async check-ins happen in the Team 15 Microsoft Teams channel.

**Responsibilities assigned (Week 04 milestone, one MVP foundation slice each):**

- **Nick Granados** (team leader this week) - Create an account and sign in with Supabase Auth *(board issue #2)*; also authored the team's `copilot-instructions.md` and the shared design-system setup.
- **Rodrigo Serdotte Freitas** - Create a pricing sheet and calculate a recommended price (the pricing calculator). *(Board issue #4)*
- **Osamagumwende "Sunny" Idahosa-Sunny** - Create and read orders from a simple dashboard. *(Board issue #3)*
- **Shared dependency noted:** the shared TypeScript types and Supabase schema (users, customers, pricing_sheets, materials, orders, quotes) are defined first, before feature data-fetching begins.

---

## 2. Project Setup

**GitHub repository (public; README lists all three team members):**
https://github.com/SERDOTTE/priceright

**Local development screenshot:**
[[INSERT SCREENSHOT HERE as an image in the Canvas editor. It must show VS Code with
the cloned PriceRight repo, and either the integrated terminal running the dev server
or a browser open at http://localhost:3000. See the checklist at the bottom.]]

**GitHub Project Board (8 issues; highest-priority issues on the Week 04 milestone):**
https://github.com/users/SERDOTTE/projects/2/views/1

Board contents:

*Week 04 milestone (highest-priority MVP foundation):*
- #2 Create an account and sign in (MVP) - Nick
- #4 Create a pricing sheet and calculate a recommended price (MVP) - Rodrigo
- #3 Create and read orders from a simple dashboard (MVP) - Sunny

*Backlog (later milestones):*
- #6 Update order status through a simple workflow (MVP)
- #7 Share a quote page with a customer for approval (MVP)
- #8 Review cash flow and payment status (MVP)
- #5 Delete outdated pricing or order records (Stretch)
- #9 Use a drag-and-drop order board (Stretch)

---

## 3. Architecture & Design Planning

### Data Model

**Database:** Supabase (PostgreSQL). A relational database fits this project well: the entities connect through clear foreign keys, and the finance dashboard metrics (revenue, receivables, overdue) are simple SQL aggregations over the orders table, so they need no table of their own.

Six tables, snake_case names and columns:

1. **users** (managed by Supabase Auth) - `id` (uuid), `email`, `name`, `created_at`. Passwords are handled by Supabase Auth and never stored by the app.
2. **customers** - `id`, `user_id` (FK to users), `name`, `email`, `phone`, `created_at`.
3. **pricing_sheets** - `id`, `user_id` (FK), `name`, `target_salary`, `working_hours_per_month`, `margin_percent`, `cost_per_minute`, `suggested_price`, `created_at`. The last two are calculated on save.
4. **materials** - `id`, `pricing_sheet_id` (FK to pricing_sheets), `name`, `unit_cost`, `quantity`. Line-item detail for a pricing sheet.
5. **orders** - `id`, `user_id` (FK), `customer_id` (FK), `description`, `status` (`quote_sent` | `approved` | `in_progress` | `delivered`), `price`, `due_date`, `payment_status` (`pending` | `paid` | `overdue`), `paid_at`, `created_at`.
6. **quotes** - `id`, `order_id` (FK to orders), `share_token` (unique, used in the public quote URL), `status` (`pending` | `approved`), `approved_at`, `created_at`.

**Relationships:**

```
users          1:N   customers
users          1:N   pricing_sheets
users          1:N   orders
pricing_sheets 1:N   materials
customers      1:N   orders
orders         1:1   quotes
```

The public quote page reaches the customer through the order (quote to order to customer), so it shows customer details without duplicating the reference.

### Design Planning

Visual language: energetic and friendly, but trustworthy - a financial tool for freelancers, not a corporate bank. Built on Tailwind CSS v4 with shadcn/ui, and documented in the repo's `copilot-instructions.md`.

**Color palette (Tailwind theme tokens, never hardcoded hex in components):**

| Token | Hex | Usage |
|---|---|---|
| `brand` (vibrant yellow) | `#FFC200` | Primary actions, titles, icons, highlights |
| `action` (orange-red) | `#FF4A3C` | Call-to-action buttons and quote approval only |
| `ink` (deep black) | `#1A1A1A` | Text and dark cards |
| Neutrals | Tailwind `slate` scale | `slate-50` page background, white cards, `slate-200` borders, `slate-500` secondary text |
| Status: paid / approved | `green-600` | Status badges, payment indicators |
| Status: pending | `#FFC200` (brand) | Status badges, receivables |
| Status: overdue / error | `red-600` | Status badges, validation errors |

Contrast rules the team agreed on: text on brand yellow is always `ink` black (white on `#FFC200` fails contrast); `action` orange-red is reserved for CTAs, while errors use `red-600`, so "act here" and "something is wrong" never look the same.

**Typography (loaded via `next/font`, no external CDN):**
- Headings: **Poppins** (bold, geometric-rounded).
- Body and numbers: **Inter**, with `tabular-nums` on all currency values so price columns align.
- Weight set: 400 / 600 / 700.

**Layout and spacing conventions:**
- Topbar (`Header`) plus centered content in `max-w-7xl`; no sidebar in the MVP.
- Content lives in white cards (`rounded-xl border shadow-sm`) over a `slate-50` page background.
- Spacing in multiples of 4 from the Tailwind scale: `p-4`/`p-6` inside cards, `gap-6` between cards, `space-y-8` between page sections; no arbitrary values like `p-[13px]`.
- The public quote page uses the same language in a single narrow column (`max-w-2xl`), in a clean document style.
- Shared UI library: **shadcn/ui** primitives (Button, Input, Card, Select, Dialog) copied into the repo and themed with the brand tokens.

---

## 4. W03 Team: Code Review Report

**Pull Request where I submitted my code review comments on my assigned teammate's repository:**
https://github.com/Avee1000/sacrament-meetings/pull/1

*(Round-robin assignment: I reviewed Sunny's individual W02 project. My review flagged a real bug in Sunny's `getMeetings(date)` query, where a Postgres `Date` value was compared with `===` to a string query param and never matched, plus the list endpoint returning 404 instead of 200 with an empty array, along with two minor cleanups.)*

---
```
============================================================
BEFORE YOU SUBMIT - QUICK CHECKLIST (delete this block; it is not part of the submission)
============================================================
[ ] Section 1: reviewed the meeting summary (present: Nick + Rodrigo; leader: Nick).
[ ] Section 2: repo URL and board URL are correct; screenshot embedded.
[ ] Screenshot shows VS Code with the cloned PriceRight repo AND the dev server
    running (yarn dev) or a browser at http://localhost:3000. NOT sacrament-meetings.
[ ] Confirmed the PR URL in Section 4 is the exact PR where YOU left the comments.
[ ] Removed every [[CONFIRM: ...]] marker and this checklist.
============================================================
```
