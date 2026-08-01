# W05 — Auth + Metadata: Design

Project: sacrament-meetings (BYU WDD 430)
Repo: E:\dev\10-byu-cursos\sacrament-meetings
Assignment: W05 Assignment — Sacrament Meeting Planner (authentication basics + metadata basics)

## Context

Weeks 1-4 built the meeting CRUD app: a `(public)` route group for browsing/searching meetings and
a `(admin)` route group (already scaffolded, currently unprotected) for creating/editing meetings.
`app/(admin)/layout.tsx` already carries a note: "Admin area. Authentication is scaffolded in Week 05."

Site-level metadata already exists in `app/layout.tsx`. No route has custom metadata yet, and there
is no Open Graph image.

**Gap found while investigating:** the public `/meetings` list page
(`app/(public)/meetings/page.tsx`) renders a "New meeting" link, an "Edit" link, and a working
`DeleteMeetingButton` (a Server Action) via `MeetingCard`, with no auth check anywhere. Anyone who
loads the public list can currently delete a meeting. Fixing this is the actual substance of "protect
the meetings management route" for this app, since the admin URLs (`/meetings/new`,
`/meetings/[id]/edit`) are only half the surface — the mutation actions themselves are reachable from
the public page.

## Goals

1. Bishopric can sign in and sign out.
2. `/meetings/new` and `/meetings/[id]/edit` redirect unauthenticated visitors to `/login`.
3. The mutation Server Actions (`createMeeting`, `updateMeeting`, `deleteMeeting`) refuse to run
   without a session — this is what actually closes the public-page gap.
4. The public meetings list stops exposing "New meeting"/"Edit"/"Delete" to anonymous visitors.
5. Root layout keeps its default metadata; the meeting detail page gets custom per-meeting metadata.
6. The site has an Open Graph image.

## Non-goals

- No signup/registration flow. One seeded bishopric account is enough (per assignment: "this login is
  for bishoprics to manage the sacrament meeting schedule").
- No password-reset flow.
- No migration runner / seed scripts committed to the repo — the `users` table is created the same
  way `meetings` was: a one-off SQL statement run against Neon (console or `psql`), documented in the
  plan, not automated.
- No restructuring of the public/admin route groups beyond what's needed to hide the three
  admin-only affordances from anonymous visitors.

## Design

### 1. Auth stack

- **Library:** `next-auth@beta` (Auth.js v5), **Credentials provider**, **JWT session strategy**
  (Credentials doesn't support database sessions, and a JWT session needs no extra `sessions` table).
- **Data:** new `users` table in the same Neon database as `meetings`:
  ```sql
  CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );
  ```
  One row seeded manually (bcrypt hash generated locally, inserted via the Neon console), matching
  how the `meetings` table itself was created in Week 1 — no migration tooling in this project.
- **`lib/auth.ts`:** NextAuth config exporting `{ handlers, auth, signIn, signOut }`.
  `authorize()` looks up the username in `users`, compares the submitted password against
  `password_hash` with `bcrypt.compare`, returns `{ id, username }` on success or `null` on failure
  (Auth.js turns `null` into a generic "invalid credentials" error — no user enumeration).
  `pages: { signIn: '/login' }`.
- **`app/api/auth/[...nextauth]/route.ts`:** re-exports `GET`/`POST` from `handlers`.
- **`app/login/page.tsx`:** username/password form. Submits to a Server Action that calls
  `signIn('credentials', formData)`; on `CredentialsSignin` error, re-renders the form with an inline
  "Invalid username or password" message (mirrors the existing `MeetingFormState` error-display
  pattern already used on the meeting form). Respects a `callbackUrl` search param so middleware
  redirects return the bishopric to the page they were trying to reach.
- **Sign-out:** a small form in `app/(admin)/layout.tsx` ("Signed in as `<username>`" + a Sign out
  button) posting to a `signOutAction` Server Action that calls `signOut()`.

### 2. Route protection

- **`middleware.ts`** wraps `auth` from `lib/auth.ts`, matcher scoped to `/meetings/new` and
  `/meetings/:id/edit`. Unauthenticated request → redirect to `/login?callbackUrl=<original path>`.
- **Defense in depth in `lib/actions.ts`:** `createMeeting`, `updateMeeting`, and `deleteMeeting` each
  call `auth()` first and `redirect('/login')` if there's no session, *before* touching the database.
  This is the fix for the public-page gap: `deleteMeeting` is invoked from `MeetingCard`, which today
  renders on the public, middleware-unprotected `/meetings` list — the action itself has to be the
  actual gate.
- **UI cleanup:** `app/(public)/meetings/page.tsx` reads the session with `auth()` and passes an
  `isAdmin` boolean down to `MeetingCard`. `MeetingCard` only renders "New meeting" (currently on the
  page itself), "Edit", and `DeleteMeetingButton` when `isAdmin` is true. Logged-out visitors see a
  read-only list; the logged-in bishopric still manages meetings from the same familiar page — no new
  admin listing page needed.

### 3. Metadata

- **`app/(public)/meetings/[id]/page.tsx`:** add `generateMetadata({ params })` that fetches the
  meeting (already fetched in the page body — reuse `getMeetingById`) and returns a title like
  `"Sacrament Meeting — July 10, 2026"` and a description summarizing presiding/conducting.
  A missing meeting falls back to a generic title (the page already 404s via `notFound()` in that
  case).
- **`app/opengraph-image.tsx`:** `next/og`'s `ImageResponse`, a simple generated 1200x630 image
  (app name + the existing `meetinghouse.svg` motif, reused as inline markup since `ImageResponse`
  can't reference `public/` files directly — recreated as JSX/SVG shapes). Applies as the site-wide
  default OG image for every route that doesn't define its own.

### 4. Config

- New env var `AUTH_SECRET` (generate via `npx auth secret`), added to `.env.local` (already
  gitignored) and to the Vercel project's environment variables for the deployed app.
- New dependencies: `next-auth@beta`, `bcryptjs` (+ `@types/bcryptjs` dev dep).

## Error handling

- Wrong credentials on `/login` → inline form error, no redirect, no user enumeration.
- Visiting `/meetings/new` or `/meetings/[id]/edit` while logged out → redirected to `/login` with a
  `callbackUrl` back to the original page.
- Calling `createMeeting`/`updateMeeting`/`deleteMeeting` without a session (e.g. a stale tab after
  sign-out) → redirect to `/login`, no partial mutation.
- `deleteMeeting`'s existing try/catch around the DB call is unchanged; the new auth check runs
  before that block.

## Testing / verification (manual, per assignment instructions)

1. `npm run lint` && `npm run build`.
2. Logged out: confirm `/meetings/new` and `/meetings/1/edit` redirect to `/login`; confirm the
   public `/meetings` list shows no New/Edit/Delete affordances.
3. Log in with the seeded account → confirm redirect back to the originally requested admin page.
4. Logged in: confirm `/meetings` now shows New/Edit/Delete, and create/edit/delete all still work
   (regression check against Week 4 functionality).
5. Sign out → confirm admin affordances disappear again and protected routes redirect once more.
6. View page source on a meeting detail page → confirm `<title>`/`<meta name="description">` reflect
   that meeting's date.
7. Visit `/opengraph-image` directly (or check page source `<meta property="og:image">`) → confirm
   it renders.

## Scope note (repo hygiene)

Per project preference, no AI/superpowers working files or specs are committed to the
`sacrament-meetings` repo itself. This spec lives in the course docs repo instead, and any local
scratch files the workflow creates inside `sacrament-meetings/.superpowers/` are kept out via
`.git/info/exclude` (local-only), not a tracked `.gitignore`.
