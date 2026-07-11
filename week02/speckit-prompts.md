# Spec-Kit Prompts — Draft (prep for W02 meeting)

Drafted ahead of time so the team doesn't burn meeting minutes writing these live.
All three proposals are drafted below — once the team votes, just run the pair that
matches the winner and ignore the rest.

Run in VS Code with the Spec-Kit Copilot extension installed, in order:
`/speckit.constitution` first, then `/speckit.specify`. Review and edit the output
together before saving it to the repo — Spec-Kit gives a starting point, not a
finished document.

The constitution prompt's required-stack paragraph is identical across all three
(Next.js App Router + TypeScript + Tailwind, per the assignment) — only the app
description changes.

---

## Option A — ClearBudget (Nick)

### `/speckit.constitution`

```
/speckit.constitution Define the governing principles for ClearBudget, a personal
budget and debt tracker web app that helps users organize monthly income, expenses,
and debts in one dashboard instead of spreadsheets or scattered banking apps.

Required stack: Next.js (App Router) with TypeScript and Tailwind CSS. Include:
TypeScript standards (strict mode, no use of `any`), Tailwind conventions
(utility-first, no custom CSS unless necessary), Next.js patterns (server vs.
client components, file-based routing), testing expectations, naming conventions,
and team collaboration guidelines.
```

### `/speckit.specify`

```
/speckit.specify Create a project specification for ClearBudget, a personal budget
and debt tracker web app. It helps everyday users who feel overwhelmed by multiple
bills, credit card statements, and loan payments get a single, simple view of where
their money goes and what they owe, and track their progress toward paying off debt.

Include: a project title and description, the purpose and target audience, user
stories for core workflows (sign up, create, read, update, delete), acceptance
criteria for each story, API endpoints, and implementation priority.

Core features to cover in the user stories:
1. Dashboard with a monthly summary: total income, total expenses, upcoming due dates.
2. Debt tracker: register each debt with balance and due date, see payoff progress over time.
3. Budget by category: set a planned amount per category (food, transport, bills) and
   compare it against actual spending.
4. Payment reminders: a list of upcoming bills so the user never misses a due date.
5. User accounts: secure sign-up and login so each user's financial data stays private.
```

---

## Option B — KitchenInventory (Sunny)

### `/speckit.constitution`

```
/speckit.constitution Define the governing principles for KitchenInventory, a pantry
and grocery tracker web app that helps households keep a digital list of the food
they currently have, so they stop overbuying and letting items expire.

Required stack: Next.js (App Router) with TypeScript and Tailwind CSS. Include:
TypeScript standards (strict mode, no use of `any`), Tailwind conventions
(utility-first, no custom CSS unless necessary), Next.js patterns (server vs.
client components, file-based routing), testing expectations, naming conventions,
and team collaboration guidelines.
```

### `/speckit.specify`

```
/speckit.specify Create a project specification for KitchenInventory, a pantry and
grocery tracker web app. It helps busy individuals and families who want to reduce
food waste and avoid buying duplicate items during grocery trips, by maintaining a
digital list of what's in their pantry or fridge.

Include: a project title and description, the purpose and target audience, user
stories for core workflows (sign up, create, read, update, delete), acceptance
criteria for each story, API endpoints, and implementation priority.

Core features to cover in the user stories:
1. Simple item entry: a basic form to quickly add or remove food items from the
   inventory list.
2. Category sorting: organize items by groups like "Produce," "Dairy," or "Dry Goods"
   for better visibility.
3. Shopping list toggle: mark an item as "needed," which moves it to a separate,
   easy-to-view shopping list.
4. User accounts: secure sign-up and login so each household's inventory stays private.

Note: the three core features above are intentionally minimal — as part of this
spec, propose 1-2 reasonable additions (e.g. expiration/best-by dates, quantities
and units, low-stock flagging) that would round out a 7-week team project scope
without overcomplicating the MVP.
```

---

## Option C — PriceRight & QuoteEasy (Rodrigo)

This proposal is the most ambitious of the three (pricing calculator + Kanban board +
public shareable quote links + cash-flow charts). The specify prompt below asks
Spec-Kit to explicitly separate MVP from stretch goals via the "implementation
priority" field — worth confirming as a team that the MVP slice is realistic for
3 people's first Next.js project in 7 weeks before committing.

### `/speckit.constitution`

```
/speckit.constitution Define the governing principles for PriceRight & QuoteEasy, a
pricing and order management web app for self-employed professionals and micro-
entrepreneurs who need to price their work correctly and track orders from quote to
delivery.

Required stack: Next.js (App Router) with TypeScript and Tailwind CSS. Include:
TypeScript standards (strict mode, no use of `any`), Tailwind conventions
(utility-first, no custom CSS unless necessary), Next.js patterns (server vs.
client components, file-based routing), testing expectations, naming conventions,
and team collaboration guidelines.
```

### `/speckit.specify`

```
/speckit.specify Create a project specification for PriceRight & QuoteEasy, a
pricing and order management web app. It helps self-employed professionals and
micro-entrepreneurs who currently underprice their products/services (missing labor
and hidden costs) and manage orders informally via notebooks or chat apps, leading
to missed deadlines, billing errors, and poor cash-flow visibility.

Include: a project title and description, the purpose and target audience, user
stories for core workflows (sign up, create, read, update, delete), acceptance
criteria for each story, API endpoints, and implementation priority — explicitly
mark each user story as MVP (must-have for a 7-week team project) or Stretch
(nice-to-have if time allows).

Core features to cover in the user stories:
1. Labor calculator and product cost sheet: user sets target salary/working hours to
   get a cost-per-minute rate; links to registered materials/inputs to suggest an
   ideal selling price based on desired profit margin.
2. Order dashboard: professionals track active orders through stages (Quote,
   Awaiting Deposit, In Production, Ready for Delivery, Paid). Note: a full
   drag-and-drop Kanban UI is a stretch goal — the MVP version can be a simple
   status field with a dropdown/button to change stage.
3. Shareable quote page: a link showing a quote summary that an end customer (no
   account required) can view and approve, updating the order status.
4. Cash flow dashboard: charts summarizing monthly revenue, short-term receivables,
   and flags for clients with pending/overdue payments.
5. User accounts: secure sign-up and login so each professional's business data
   stays private.
```

---

## After running the chosen pair

- Read every generated section critically — Spec-Kit doesn't know your team's real
  constraints (7-week block, who's building what, skill levels).
- Fix anything factually wrong or out of scope for the timeline before saving.
- Save the final doc into the repo (Spec-Kit typically writes to something like
  `specs/` or `docs/` — check the extension's output location) and link it from
  the README.
- Use the user stories directly as the source for GitHub Issues in step 6 of the
  meeting agenda.
