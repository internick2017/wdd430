# W02 Team Project — Meeting Agenda (Team 15)

**Team:** Nick Granados, Rodrigo Serdotte Freitas, Osamagumwende Flourish "Sunny" Idahosa-Sunny
**When:** Thursday 22:00 (Brasil / Paraná, UTC-3) = Friday 01:00 UTC
**Team lead this week:** _TBD — confirm at start of meeting_
**Goal:** Pick the project, stand up the repo, agree on workflow rules, generate the spec, build the project board — all "good enough to start," not perfect.

Suggested timebox for a ~75-90 min call. Adjust live as needed.

---

## 0. Open (5 min)
- Prayer, quick check-in.
- Confirm who is team lead this week and who is scribe (shared Teams doc for decisions/action items).

## 1. Select the project proposal (15 min)
- Each member gives a 1-2 min pitch/recap of their proposal (strengths, feasibility in 7 weeks, excitement level).
- Compare using the table below, then vote. Aim for consensus; majority vote if needed.

| Proposal | Owner | Core problem | Feasibility (7 wks) | Excitement (1-5) | Notes |
|---|---|---|---|---|---|
| ClearBudget | Nick | People lose track of debts/bills across scattered apps → missed payments, fees, stress | CRUD-heavy, no complex integrations needed for MVP; auth + DB + dashboard fits Next.js full-stack scope well | | |
| KitchenInventory | Sunny | People overbuy groceries / let food expire because they can't remember what's in stock while shopping | Simple CRUD (items + categories) with a "needed" toggle; the 3 listed features alone may be light for 7 weeks — good sign, not a blocker, but worth asking Sunny what she'd add (expiration dates? quantities? multi-user households?) | | |
| PriceRight & QuoteEasy | Rodrigo | Self-employed workers/artisans underprice their work (miss labor/hidden costs) and lose track of orders via notebooks/WhatsApp → billing errors, missed deadlines, cash-flow blindness | Most ambitious of the three: pricing calculator + drag-and-drop Kanban + public shareable quote pages (no-auth guest view) + charts/alerts. Real full-stack depth (great portfolio piece) but Kanban drag-and-drop and the public real-time-updating quote link are meaningfully harder to scope for a 7-week block alongside 3 people's first Next.js project — worth asking Rodrigo which 1-2 features he'd cut for MVP and defer the rest as stretch goals | | |

**Nick's talking points for ClearBudget** (keep it honest, not a hard sell):
- Clear, relatable problem: everyone has bills/debts spread across banks, cards, and apps — easy for teammates and the grader to understand without domain expertise.
- Scope fits a 7-week block: the MVP is CRUD (income/expenses/debts) + a dashboard + auth. No third-party payment processing or bank integrations required, so it's buildable without unpredictable blockers.
- Natural fit for the required stack: relational-ish data (users → entries → categories), server-rendered dashboard, straightforward API routes — plays to Next.js App Router's strengths.
- Room to grow if the team wants more challenge later (payment reminders, charts, categories) without needing it for MVP.
- Trade-off to acknowledge: it's a "dashboard app" pattern the team may have seen before — worth naming so the team can weigh it honestly against the other two proposals rather than take it at face value.

## 2. Repository setup (15-20 min)
Whoever is driving (share screen), once the proposal is picked:
- [ ] `npx create-next-app@latest` (or `yarn create next-app` if npx is flaky) → select **TypeScript**, **Tailwind CSS**, **App Router**.
- [ ] Confirm `.gitignore` for Node/Next is present (auto-included).
- [ ] Push to a **new public** GitHub repo (team-owned, not a personal fork).
- [ ] Update `README.md`: list all 3 team members + one-line project description.
- [ ] Invite all team members as collaborators.

## 3. Branching strategy (5 min — just confirm, not much to debate)
- `main` is protected — no direct pushes.
- All work on feature branches: `feature/<short-name>` (e.g. `feature/user-auth`, `feature/debt-tracker`).
- PRs required to merge into `main`; at least 1 teammate review before merge.

## 4. Code standards (5-10 min)
- [ ] Confirm ESLint is present (auto-included by create-next-app).
- [ ] `npm install --save-dev prettier eslint-config-prettier` (or `yarn add -D ...`).
- [ ] Add a shared `.prettierrc` to the repo so formatting is identical for everyone.

## 5. Generate the spec with Spec-Kit (15-20 min)
- Use the pre-drafted prompts in [`speckit-prompts.md`](./speckit-prompts.md) — it has a ready-to-run Option A/B/C pair (ClearBudget / KitchenInventory / PriceRight & QuoteEasy); just run whichever pair matches the vote.
- Run `/speckit.constitution`, then `/speckit.specify` in VS Code with the Spec-Kit Copilot extension.
- As a team, skim the output for accuracy — don't rabbit-hole editing every line live; flag anything clearly wrong and fix it, defer polish to async follow-up.
- Save the final spec doc into the repo (e.g. `docs/specification.md` or wherever Spec-Kit writes it).

## 6. GitHub Project Board (15-20 min)
- [ ] Create the board (see assignment's GitHub Projects Setup Instructions link).
- [ ] Turn the spec's core user stories into Issues with acceptance criteria (backend/frontend/database tasks broken out).
- [ ] Add **at least 7 issues** to the board.
- [ ] Assign a first round of issues based on interest/expertise; leave some in the backlog for later prioritization.

## 7. Wrap-up (5 min)
- [ ] Pick the team lead for next week's meeting.
- [ ] Scribe posts the decisions doc + action items in the Team 15 Teams channel.
- [ ] Confirm each member knows what to submit individually in Canvas (repo link, board link, spec link, reflection).

---

## After the meeting — individual Canvas submission checklist
- Team Meeting Summary: attendees, team lead, chosen proposal + why.
- Link to the public GitHub repo.
- Link to the GitHub Project Board.
- Link to the spec doc in the repo + 2-3 sentence reflection on the Spec-Kit process.
- W02 Team Code Review Report (separate assignment — issue URL + rendered site review).
