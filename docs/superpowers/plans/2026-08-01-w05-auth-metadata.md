# W05 Auth + Metadata Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Auth.js credentials-based login/logout, protect the meeting-management routes and their
Server Actions, hide admin controls from anonymous visitors, and add route-level metadata + an Open
Graph image to the `sacrament-meetings` app.

**Architecture:** Auth.js v5 (`next-auth@beta`) with a Credentials provider backed by a new `users`
table in the existing Neon database, JWT sessions (no session table). `middleware.ts` gates the two
admin URLs; each mutating Server Action independently checks the session (this is what actually closes
the delete-button gap on the public list page). Metadata: `generateMetadata()` on the meeting detail
page, plus a site-wide `app/opengraph-image.tsx`.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, `@neondatabase/serverless`,
`zod`, adding `next-auth@beta` and `bcryptjs`. Package manager: **yarn** (this project uses
`yarn.lock`; `npm`/`npx` are unreliable on this machine — use `yarn` for every command below).

## Global Constraints

- Package manager is **yarn** — never `npm`/`npx` in any step.
- Auth session strategy is **JWT** (Credentials provider doesn't support database sessions) —
  explicit `session: { strategy: 'jwt' }`.
- **No migration tooling** exists in this project (the `meetings` table itself was created by hand
  against Neon). The `users` table is created and seeded the same way: raw SQL run once against Neon,
  documented in Task 3, not scripted into the repo.
- **One seeded bishopric account.** No signup/registration flow, no password reset.
- Protected URLs are exactly `/meetings/new` and `/meetings/:id/edit`.
- **No automated test framework is configured in this project** (only `eslint`, `tsc`, and manual
  dev-server verification — consistent with Weeks 1-4, see
  `docs/superpowers/plans/2026-07-10-sacrament-meetings.md`). Every task below verifies manually via
  the dev server / `curl` / browser instead of a test runner.
- Follow existing conventions: Tailwind utility classes inline (see `components/MeetingForm.tsx`,
  `components/DeleteMeetingButton.tsx`), `useActionState` for client forms bound to Server Actions,
  one `*-db.ts` file per entity in `lib/`, path alias `@/` for imports.
- Per project preference, **no plan/spec/AI-tooling files are committed to the `sacrament-meetings`
  repo** — this plan lives in the course docs repo instead. Any local scratch files the execution
  workflow creates inside `sacrament-meetings/.superpowers/` are already covered by
  `.git/info/exclude` (local-only).

---

### Task 1: Shared Neon client (`lib/db.ts`)

Two files will each need a Neon client (`lib/meetings-db.ts` today, `lib/users-db.ts` from Task 4).
Extract the client into one shared module instead of constructing it twice.

**Files:**
- Create: `lib/db.ts`
- Modify: `lib/meetings-db.ts:1-7`

**Interfaces:**
- Produces: `sql` (the Neon tagged-query client) importable from `@/lib/db`, used by every DB-access
  file in the app.

- [ ] **Step 1: Create `lib/db.ts`**

```ts
import { neon } from '@neondatabase/serverless';

// One Neon client for the whole app. neon() only builds the client; it does
// not open a connection until a query actually runs, so importing this file
// is cheap. DATABASE_URL comes from .env.local locally and from Vercel in
// deploys.
export const sql = neon(process.env.DATABASE_URL!);
```

- [ ] **Step 2: Update `lib/meetings-db.ts` to use the shared client**

Replace lines 1-7 (the `neon` import, the comment above the client, and the `const sql = neon(...)`
line):

```ts
import { sql } from './db';
```

with the rest of the file (starting from `import type { SacramentMeeting } from './types';` and the
`PAGE_SIZE` export) unchanged.

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 4: Verify the app still works**

Run: `yarn dev`, visit `http://localhost:3000/meetings`. Expected: the meetings list still loads
(same data as before — this step only moved where the client is constructed).

- [ ] **Step 5: Commit**

```bash
git add lib/db.ts lib/meetings-db.ts
git commit -m "Extract shared Neon client into lib/db.ts"
```

---

### Task 2: Install auth dependencies and generate `AUTH_SECRET`

**Files:**
- Modify: `package.json`, `yarn.lock`
- Modify: `.env.local` (gitignored — not committed)

**Interfaces:**
- Produces: `next-auth`, `bcryptjs` available to import; `process.env.AUTH_SECRET` available at
  runtime.

- [ ] **Step 1: Install dependencies**

Run: `yarn add next-auth@beta bcryptjs`
Run: `yarn add -D @types/bcryptjs`
Expected: `package.json` gains `next-auth` and `bcryptjs` under `dependencies`, `@types/bcryptjs`
under `devDependencies`; `yarn.lock` updates.

- [ ] **Step 2: Generate a session secret**

Run: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
Expected: a random base64 string printed to the terminal.

- [ ] **Step 3: Add it to `.env.local`**

Append a line to `.env.local` (it already exists with `DATABASE_URL`):

```
AUTH_SECRET=<paste the generated value from Step 2>
```

- [ ] **Step 4: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0 (new deps installed but not yet imported anywhere).

- [ ] **Step 5: Commit**

```bash
git add package.json yarn.lock
git commit -m "Add next-auth and bcryptjs dependencies"
```

Note: `.env.local` is gitignored and will not be committed. Remember to add the same `AUTH_SECRET`
value to the Vercel project's Environment Variables before deploying this week's work.

---

### Task 3: Create and seed the `users` table (manual Neon step)

No application files change in this task — it is a one-time database setup step, done the same way
the `meetings` table itself was created (Week 1, by hand against Neon — no migration runner in this
project).

**Files:** none (Neon database only)

- [ ] **Step 1: Create the table**

Open the Neon console SQL editor for this project's database (or `psql "$DATABASE_URL"` if you have
`psql` installed) and run:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);
```

- [ ] **Step 2: Hash a password for the seeded account**

`bcryptjs` was installed in Task 2. Pick a username and password for the bishopric account, then run
(replace `YOUR_PASSWORD`):

Run: `node -e "require('bcryptjs').hash('YOUR_PASSWORD', 10).then(console.log)"`
Expected: a `$2a$10$...` hash string printed to the terminal. Copy it.

- [ ] **Step 3: Insert the seeded user**

In the same SQL editor, run (substitute your chosen username and the hash from Step 2):

```sql
INSERT INTO users (username, password_hash)
VALUES ('bishopric', '$2a$10$...paste the hash here...');
```

- [ ] **Step 4: Verify**

Run: `SELECT id, username FROM users;`
Expected: one row with the username you chose.

Keep the plaintext password somewhere safe (e.g. a password manager) — you'll need it to test the
login flow in Task 8 and for the assignment's manual verification.

---

### Task 4: `lib/users-db.ts` — user lookup

**Files:**
- Create: `lib/users-db.ts`

**Interfaces:**
- Consumes: `sql` from `@/lib/db` (Task 1)
- Produces: `getUserByUsername(username: string): Promise<AuthUser | undefined>`, and the `AuthUser`
  type (`{ id: number; username: string; passwordHash: string }`), for `lib/auth.ts` (Task 5).

- [ ] **Step 1: Create `lib/users-db.ts`**

```ts
import { sql } from './db';

export interface AuthUser {
  id: number;
  username: string;
  passwordHash: string;
}

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
}

// Look up a single user by username for the Credentials provider's
// authorize() callback. Returns undefined if no user has that username.
export async function getUserByUsername(username: string): Promise<AuthUser | undefined> {
  const rows = (await sql.query(
    `SELECT id, username, password_hash FROM users WHERE username = $1`,
    [username]
  )) as UserRow[];

  const row = rows[0];
  return row
    ? { id: row.id, username: row.username, passwordHash: row.password_hash }
    : undefined;
}
```

- [ ] **Step 2: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add lib/users-db.ts
git commit -m "Add getUserByUsername lookup for auth"
```

---

### Task 5: `lib/auth.ts` — Auth.js configuration

**Files:**
- Create: `lib/auth.ts`

**Interfaces:**
- Consumes: `getUserByUsername` from `@/lib/users-db` (Task 4)
- Produces: `handlers` (for Task 6's route handler), `auth` (for Task 7's middleware, Task 9's layout,
  Task 10's Server Actions), `signIn`/`signOut` (for Task 8's `lib/auth-actions.ts`) — all exported
  from `@/lib/auth`.

- [ ] **Step 1: Create `lib/auth.ts`**

```ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { getUserByUsername } from './users-db';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const username = credentials?.username;
        const password = credentials?.password;
        if (typeof username !== 'string' || typeof password !== 'string') {
          return null;
        }

        const user = await getUserByUsername(username);
        if (!user) {
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
          return null;
        }

        return { id: String(user.id), name: user.username };
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
});
```

- [ ] **Step 2: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add lib/auth.ts
git commit -m "Add Auth.js credentials configuration"
```

---

### Task 6: Auth API route handler

**Files:**
- Create: `app/api/auth/[...nextauth]/route.ts`

**Interfaces:**
- Consumes: `handlers` from `@/lib/auth` (Task 5)

- [ ] **Step 1: Create the route handler**

```ts
import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;
```

- [ ] **Step 2: Verify the provider endpoint responds**

Run: `yarn dev`, then in another terminal: `curl -s http://localhost:3000/api/auth/providers`
Expected: JSON containing a `"credentials"` provider entry (e.g. `"id":"credentials"`).

- [ ] **Step 3: Commit**

```bash
git add "app/api/auth/[...nextauth]/route.ts"
git commit -m "Add Auth.js API route handler"
```

---

### Task 7: `middleware.ts` — protect the admin URLs

**Files:**
- Create: `middleware.ts` (repo root, alongside `next.config.ts`)

**Interfaces:**
- Consumes: `auth` from `@/lib/auth` (Task 5)

- [ ] **Step 1: Create `middleware.ts`**

```ts
import { auth } from '@/lib/auth';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  if (!isLoggedIn) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return Response.redirect(loginUrl);
  }
});

export const config = {
  matcher: ['/meetings/new', '/meetings/:id/edit'],
};
```

- [ ] **Step 2: Verify protected routes redirect when logged out**

Run: `yarn dev`, then: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/meetings/new`
Expected: `307 http://localhost:3000/login?callbackUrl=%2Fmeetings%2Fnew` (or similar — a 307 to
`/login` with a `callbackUrl` query param).

Repeat for an edit URL: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:3000/meetings/1/edit`
Expected: same pattern, redirecting to `/login?callbackUrl=%2Fmeetings%2F1%2Fedit`.

- [ ] **Step 3: Verify public routes are unaffected**

Run: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/meetings`
Expected: `200` (not redirected — this route isn't in the matcher).

- [ ] **Step 4: Commit**

```bash
git add middleware.ts
git commit -m "Protect /meetings/new and /meetings/:id/edit with auth middleware"
```

Note: `/login` doesn't exist yet (Task 8), so the redirect target will 404 until then — that's
expected at this point in the plan.

---

### Task 8: Login page and sign-in Server Action

**Files:**
- Create: `lib/auth-actions.ts`
- Create: `app/login/page.tsx`

**Interfaces:**
- Consumes: `signIn`, `signOut` from `@/lib/auth` (Task 5)
- Produces: `loginAction(prevState: LoginFormState, formData: FormData): Promise<LoginFormState>`,
  `LoginFormState` (`{ error?: string }`), and `signOutAction(): Promise<void>` — `signOutAction` is
  consumed by Task 9's admin layout.

- [ ] **Step 1: Create `lib/auth-actions.ts`**

```ts
'use server';

import { AuthError } from 'next-auth';
import { signIn, signOut } from './auth';

export interface LoginFormState {
  error?: string;
}

// Only allow redirecting back to a same-app relative path. formData's
// callbackUrl is client-controlled, so a bare string would let a crafted
// login link redirect somewhere off-site after a successful sign-in.
function safeCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  return '/meetings';
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  try {
    await signIn('credentials', {
      username: formData.get('username'),
      password: formData.get('password'),
      redirectTo: safeCallbackUrl(formData.get('callbackUrl')),
    });
    return {};
  } catch (error) {
    // signIn() throws a special redirect error internally on success — only
    // treat actual AuthError instances as a failed login, and let anything
    // else (like that redirect) propagate.
    if (error instanceof AuthError) {
      return { error: 'Invalid username or password.' };
    }
    throw error;
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: '/meetings' });
}
```

- [ ] **Step 2: Create `app/login/page.tsx`**

```tsx
'use client';

import { useActionState } from 'react';
import { useSearchParams } from 'next/navigation';
import { loginAction, type LoginFormState } from '@/lib/auth-actions';

const initialState: LoginFormState = {};

const inputClass =
  'w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') ?? '/meetings';
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">Sign in</h1>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div>
          <label htmlFor="username" className="block text-sm font-medium">
            Username
          </label>
          <input id="username" name="username" type="text" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            Password
          </label>
          <input id="password" name="password" type="password" required className={inputClass} />
        </div>
        <p role="alert" aria-live="polite" className="min-h-5 text-sm text-red-600">
          {state.error}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 4: Verify the full login flow**

Run: `yarn dev`, visit `http://localhost:3000/meetings/new` in a browser (logged out). Expected:
redirected to `/login?callbackUrl=%2Fmeetings%2Fnew`.

Enter a wrong password for the seeded username from Task 3. Expected: "Invalid username or
password." shown, still on `/login`.

Enter the correct username/password. Expected: redirected to `/meetings/new` (the original
`callbackUrl`), the "Create a Meeting" form renders.

- [ ] **Step 5: Commit**

```bash
git add lib/auth-actions.ts app/login/page.tsx
git commit -m "Add login page and sign-in Server Action"
```

---

### Task 9: Sign-out control in the admin layout

**Files:**
- Modify: `app/(admin)/layout.tsx`

**Interfaces:**
- Consumes: `auth` from `@/lib/auth` (Task 5), `signOutAction` from `@/lib/auth-actions` (Task 8)

- [ ] **Step 1: Rewrite `app/(admin)/layout.tsx`**

```tsx
import { auth } from '@/lib/auth';
import { signOutAction } from '@/lib/auth-actions';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded bg-amber-50 px-4 py-2 text-sm text-amber-800">
        <span>
          Admin area{session?.user?.name ? ` — signed in as ${session.user.name}` : ''}
        </span>
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded border border-amber-300 px-3 py-1 font-semibold hover:bg-amber-100"
          >
            Sign out
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Verify sign-out**

With the dev server running and logged in (from Task 8), visit `http://localhost:3000/meetings/new`.
Expected: amber bar reads "Admin area — signed in as `<your username>`" with a "Sign out" button.

Click "Sign out". Expected: redirected to `/meetings`.

Visit `http://localhost:3000/meetings/new` again. Expected: redirected back to `/login` (session is
gone).

- [ ] **Step 3: Commit**

```bash
git add "app/(admin)/layout.tsx"
git commit -m "Show signed-in user and sign-out control in admin layout"
```

---

### Task 10: Defense-in-depth session checks in `lib/actions.ts`

This is the fix for the actual gap: `deleteMeeting` (and the other two mutations) are Server Actions,
callable independently of which page rendered the form that invokes them. `deleteMeeting` in
particular is invoked from `MeetingCard`, which today renders on the public, middleware-unprotected
`/meetings` list. The action itself has to check the session.

**Files:**
- Modify: `lib/actions.ts`

**Interfaces:**
- Consumes: `auth` from `@/lib/auth` (Task 5)

- [ ] **Step 1: Import `auth`**

At the top of `lib/actions.ts`, add to the existing imports:

```ts
import { auth } from './auth';
```

- [ ] **Step 2: Guard `createMeeting`**

In `createMeeting` (currently starting at line 139), add a session check as the first line of the
function body, before `MeetingFormSchema.safeParse(...)`:

```ts
export async function createMeeting(
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }

  const parsed = MeetingFormSchema.safeParse(rawValues(formData));
  // ...rest of the function is unchanged
```

- [ ] **Step 3: Guard `updateMeeting`**

Same pattern, first line of `updateMeeting` (currently starting at line 167):

```ts
export async function updateMeeting(
  id: number,
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }

  const parsed = MeetingFormSchema.safeParse(rawValues(formData));
  // ...rest of the function is unchanged
```

- [ ] **Step 4: Guard `deleteMeeting`**

Same pattern, first line of `deleteMeeting` (currently starting at line 200):

```ts
export async function deleteMeeting(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }

  const id = Number(formData.get('id'));
  // ...rest of the function is unchanged
```

- [ ] **Step 5: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 6: Verify the gap is closed**

With the dev server running, **log out**, then visit `http://localhost:3000/meetings` (the Delete
button is still visible here at this point in the plan — Task 11 hides it). Click "Delete" on any
meeting and confirm the dialog. Expected: redirected to `/login` instead of the meeting being
deleted. Refresh `/meetings` and confirm that meeting is still listed.

- [ ] **Step 7: Commit**

```bash
git add lib/actions.ts
git commit -m "Require an active session for meeting mutations"
```

---

### Task 11: Hide admin controls from anonymous visitors

**Files:**
- Modify: `app/(public)/meetings/page.tsx`
- Modify: `components/MeetingCard.tsx`

**Interfaces:**
- Consumes: `auth` from `@/lib/auth` (Task 5)
- Produces: `MeetingCard` now takes an `isAdmin: boolean` prop (breaking change to its existing
  signature — the only other call site is `app/(public)/meetings/page.tsx`, updated in this same
  task).

- [ ] **Step 1: Update `app/(public)/meetings/page.tsx`**

Add the `auth` import and compute `isAdmin`, then conditionally render the "New meeting" link and
pass `isAdmin` to `MeetingCard`:

```tsx
import Link from 'next/link';
import MeetingCard from '@/components/MeetingCard';
import MeetingSearch from '@/components/MeetingSearch';
import Pagination from '@/components/Pagination';
import { getMeetings, countMeetings, PAGE_SIZE } from '@/lib/meetings-db';
import { auth } from '@/lib/auth';
import { t } from '@/lib/i18n/en';

export default async function MeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  // In Next.js 16 searchParams is async: it must be awaited before use.
  const { query = '', page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  // Fetch the current page of results, the total count, and the session in
  // parallel.
  const [meetings, total, session] = await Promise.all([
    getMeetings({ query, page: currentPage }),
    countMeetings({ query }),
    auth(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const isAdmin = !!session;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('list.title')}</h1>
        {isAdmin ? (
          <Link
            href="/meetings/new"
            className="rounded bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            New meeting
          </Link>
        ) : null}
      </div>

      <MeetingSearch />

      {meetings.length === 0 ? (
        <p className="text-slate-500">{t('list.empty')}</p>
      ) : (
        <ul className="space-y-4">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} isAdmin={isAdmin} />
          ))}
        </ul>
      )}

      <Pagination totalPages={totalPages} />
    </div>
  );
}
```

- [ ] **Step 2: Update `components/MeetingCard.tsx`**

```tsx
import Link from 'next/link';
import type { SacramentMeeting } from '@/lib/types';
import { t } from '@/lib/i18n/en';
import DeleteMeetingButton from './DeleteMeetingButton';

const meetingTypeLabel: Record<SacramentMeeting['meetingType'], string> = {
  testimony: t('meetingType.testimony'),
  regular: t('meetingType.regular'),
  stake: t('meetingType.stake'),
  general: t('meetingType.general'),
  special: t('meetingType.special'),
};

export default function MeetingCard({
  meeting,
  isAdmin,
}: {
  meeting: SacramentMeeting;
  isAdmin: boolean;
}) {
  const formattedDate = new Date(`${meeting.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <li className="rounded border border-slate-200 p-4 shadow-sm">
      <p className="text-sm uppercase tracking-wide text-slate-500">
        {meetingTypeLabel[meeting.meetingType]}
      </p>
      <h2 className="text-lg font-semibold">{formattedDate}</h2>
      <p className="text-sm text-slate-600">
        {t('meeting.presiding')}: {meeting.presiding}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link href={`/meetings/${meeting.id}`} className="text-slate-800 underline">
          {t('list.viewDetails')}
        </Link>
        {isAdmin ? (
          <>
            <Link href={`/meetings/${meeting.id}/edit`} className="text-slate-800 underline">
              Edit
            </Link>
            <DeleteMeetingButton id={meeting.id} />
          </>
        ) : null}
      </div>
    </li>
  );
}
```

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 4: Verify**

Logged out, visit `http://localhost:3000/meetings`. Expected: no "New meeting" button, no "Edit"
links, no "Delete" buttons — only "View details" per meeting.

Log in (Task 8's flow), visit `/meetings` again. Expected: "New meeting" button, "Edit" links, and
"Delete" buttons all present and working (create, edit, and delete a test meeting to confirm no
regression from Weeks 3-4).

- [ ] **Step 5: Commit**

```bash
git add "app/(public)/meetings/page.tsx" components/MeetingCard.tsx
git commit -m "Hide meeting management controls from anonymous visitors"
```

---

### Task 12: Route-specific metadata on the meeting detail page

`generateMetadata` and the page component both need the same meeting record. `getMeetingById` isn't
wrapped in React's `cache()`, so without one it would run twice per request (once for metadata, once
for the page body) — wrap it so both calls in the same request share one query.

**Files:**
- Modify: `lib/meetings-db.ts` (wrap `getMeetingById` in `cache()`)
- Modify: `app/(public)/meetings/[id]/page.tsx`

**Interfaces:**
- Produces: `generateMetadata` export from the meeting detail route (Next.js convention, no other
  code calls this directly).

- [ ] **Step 1: Wrap `getMeetingById` in `cache()`**

In `lib/meetings-db.ts`, add `import { cache } from 'react';` to the top imports (alongside the
existing `neon`/`sql`/`SacramentMeeting` imports), then replace the whole `getMeetingById` function
(the `function ... { ... }` block, unchanged inside) with this `cache()`-wrapped version — note the
`function` keyword is now an argument to `cache(...)` and the whole thing ends with `);` instead of
just `}`:

```ts
// "Current" =... (getCurrentMeeting, below this, is unchanged)

export const getMeetingById = cache(async function getMeetingById(
  id: number
): Promise<SacramentMeeting | undefined> {
  if (!Number.isInteger(id)) {
    return undefined;
  }
  const rows = (await sql.query(
    `SELECT ${SELECT_COLUMNS} FROM meetings WHERE id = $1`,
    [id]
  )) as MeetingRow[];
  return rows[0] ? mapRow(rows[0]) : undefined;
});
```

Every other function in the file (`getMeetings`, `countMeetings`, `getCurrentMeeting`, the mutations)
is unchanged.

- [ ] **Step 2: Add `generateMetadata` to the meeting detail page**

Rewrite `app/(public)/meetings/[id]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MeetingDetail from '@/components/MeetingDetail';
import { getMeetingById } from '@/lib/meetings-db';
import type { SacramentMeeting } from '@/lib/types';

const MEETING_TYPE_LABEL: Record<SacramentMeeting['meetingType'], string> = {
  testimony: 'Fast & Testimony Meeting',
  regular: 'Sacrament Meeting',
  stake: 'Stake Conference',
  general: 'General Conference',
  special: 'Special Meeting',
};

function formatMeetingDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return { title: 'Meeting not found' };
  }

  const meeting = await getMeetingById(numericId);
  if (!meeting) {
    return { title: 'Meeting not found' };
  }

  const typeLabel = MEETING_TYPE_LABEL[meeting.meetingType];
  const formattedDate = formatMeetingDate(meeting.date);

  return {
    title: `${typeLabel} — ${formattedDate}`,
    description: `${typeLabel} on ${formattedDate}, presided by ${meeting.presiding} and conducted by ${meeting.conducting}.`,
  };
}

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);

  // A non-numeric id (e.g. /meetings/abc) or a missing record both render the
  // built-in 404 page. The /api/meetings/[id] route still distinguishes 400 vs
  // 404 for direct API callers, which is what the assignment checklist tests.
  if (!Number.isInteger(numericId)) {
    notFound();
  }

  const meeting = await getMeetingById(numericId);
  if (!meeting) {
    notFound();
  }

  return <MeetingDetail meeting={meeting} />;
}
```

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 4: Verify**

Run: `yarn dev`, then: `curl -s http://localhost:3000/meetings/1 | grep -o "<title>[^<]*</title>"`
Expected: a title like `<title>Sacrament Meeting — Friday, July 10, 2026</title>` (using meeting id 1's
actual date/type).

Run: `curl -s http://localhost:3000/meetings/1 | grep 'name="description"'`
Expected: a `<meta name="description" content="...presided by ...">` tag reflecting that meeting.

- [ ] **Step 5: Commit**

```bash
git add lib/meetings-db.ts "app/(public)/meetings/[id]/page.tsx"
git commit -m "Add per-meeting metadata to the meeting detail page"
```

---

### Task 13: Open Graph image

**Files:**
- Create: `app/opengraph-image.tsx`

- [ ] **Step 1: Create `app/opengraph-image.tsx`**

```tsx
import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#1e293b',
          color: '#ffffff',
        }}
      >
        <div style={{ fontSize: 96, marginBottom: 24 }}>⛪</div>
        <div style={{ fontSize: 64, fontWeight: 700 }}>Sacrament Meeting Planner</div>
        <div style={{ fontSize: 32, fontWeight: 400, color: '#cbd5e1', marginTop: 12 }}>
          Riverside Ward
        </div>
      </div>
    ),
    { ...size }
  );
}
```

- [ ] **Step 2: Verify**

Run: `yarn dev`, then: `curl -s -o /dev/null -w "%{http_code} %{content_type}\n" http://localhost:3000/opengraph-image`
Expected: `200 image/png`.

Visit `http://localhost:3000/meetings` and view page source. Expected: a
`<meta property="og:image" content="...opengraph-image...">` tag is present (Next.js wires this up
automatically once the file exists).

- [ ] **Step 3: Commit**

```bash
git add app/opengraph-image.tsx
git commit -m "Add generated Open Graph image"
```

---

### Task 14: Final quality checks and full manual regression

This mirrors the assignment's own "Run quick quality checks" instructions.

**Files:** none (verification only — fix and commit only if something fails)

- [ ] **Step 1: Lint**

Run: `yarn lint`
Expected: no errors. If there are errors, fix them and commit the fix before continuing.

- [ ] **Step 2: Build**

Run: `yarn build`
Expected: build succeeds with no type or build errors. If it fails, fix and commit before
continuing.

- [ ] **Step 3: Full manual flow, start to finish**

With `yarn dev` running and starting **logged out**:

1. Visit `/meetings/new` → redirected to `/login?callbackUrl=%2Fmeetings%2Fnew`.
2. Submit the wrong password → "Invalid username or password." shown.
3. Submit the correct credentials (from Task 3) → redirected to `/meetings/new`.
4. Create a test meeting → succeeds, redirected to `/meetings`.
5. On `/meetings`, confirm "New meeting", "Edit", and "Delete" are all visible.
6. Edit the test meeting → succeeds.
7. Delete the test meeting → succeeds, confirm it's gone from the list.
8. Click "Sign out" in the admin bar → redirected to `/meetings`, admin controls disappear.
9. Visit `/meetings/new` again → redirected to `/login` once more.

- [ ] **Step 4: Confirm metadata**

View page source on a meeting detail page (e.g. `/meetings/1`) → confirm `<title>` and
`<meta name="description">` reflect that meeting. Confirm `<meta property="og:image">` is present on
at least one page.

No commit needed for this task unless Steps 1-2 required fixes.
