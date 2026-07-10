# Sacrament Meeting Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the WDD 430 W02 Sacrament Meeting Planner — a Next.js app for viewing, listing, and printing sacrament meeting programs, backed by typed in-memory data and API routes.

**Architecture:** Next.js App Router + TypeScript + Tailwind CSS. A single ordered `program: ProgramItem[]` (discriminated union of speaker/musical-number) models each meeting's agenda. An async `lib/meetings-db.ts` module (Promise-returning functions, even though backed by an in-memory array) is the only place that would need to change when a real database replaces it. Pages fetch data through the app's own `/api/meetings*` routes (per the assignment's requirement), except the `/meetings/current` redirect page, which imports the data module directly since it never renders data, only redirects. All UI copy lives in one flat string dictionary (`lib/i18n/en.ts`) read through a `t()` helper, so adding a second language later is additive, not a rewrite.

**Tech Stack:** Next.js (App Router, latest), React, TypeScript, Tailwind CSS, Yarn (Classic 1.22.22) as package manager — `npm`/`npx` are broken on this machine.

## Global Constraints

- Repo location: `E:\dev\10-byu-cursos\sacrament-meetings` (new standalone git repo, matches existing BYU-course-repo convention).
- Package manager: **yarn only**. `npm exec`/`npx` fail on this machine with `npm error Class extends value undefined is not a constructor or null` (confirmed 2026-07-10). Use `yarn create next-app`, `yarn dev`, `yarn lint`, `yarn build`, `yarn tsc --noEmit`.
- Scaffold flags: `--typescript --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-yarn` (no `src/` directory — `app/`, `components/`, `lib/` all live at the repo root, per the assignment's suggested structure).
- No `any` types anywhere (assignment requirement) — every prop, function signature, and API return value must be explicitly typed.
- Git workflow: commit the bare scaffold to `main` first and push it, then do **all** assignment work on a `peer-code-review` branch. Never commit assignment code to `main`. Open (but do not merge) a PR from `peer-code-review` into `main` at the end.
- Data-access rule: `app/meetings/page.tsx` and `app/meetings/[id]/page.tsx` fetch through `/api/meetings` and `/api/meetings/[id]` (never import `lib/meetings-db.ts` directly) — this is graded explicitly by the assignment. `app/meetings/current/page.tsx` is the one documented exception: it imports `getCurrentMeeting` directly because it never renders meeting data, only computes an id and redirects.
- Any action that touches GitHub or Vercel (repo creation, `git push`, PR creation, Vercel project linking) is a checkpoint — confirm with Nick before running it, since these are externally-visible actions tied to his accounts.

---

### Task 1: Scaffold the Next.js app

**Files:**
- Create: entire `E:\dev\10-byu-cursos\sacrament-meetings\` directory (via `create-next-app`)

**Interfaces:**
- Produces: the whole scaffold — `package.json` with `dev`/`lint`/`build` scripts, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `tsconfig.json`, `eslint.config.mjs`, Tailwind wiring already configured by the scaffold. Every later task builds on this.

- [ ] **Step 1: Confirm yarn and node are available**

Run: `node -v && yarn -v`
Expected: `v24.18.0` (or newer) and `1.22.22` (or newer). If either command is missing, stop and flag it — don't try `npm`/`npx` as a substitute (confirmed broken on this machine).

- [ ] **Step 2: Scaffold the project**

Run (from `E:\dev\10-byu-cursos\`):
```bash
cd "E:/dev/10-byu-cursos"
yarn create next-app sacrament-meetings --typescript --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-yarn
```
If the CLI prompts for anything not covered by these flags (e.g. Turbopack for `next dev`), accept the default.

- [ ] **Step 3: Verify the dev server runs**

Run:
```bash
cd "E:/dev/10-byu-cursos/sacrament-meetings"
yarn dev
```
Expected: server starts on `http://localhost:3000` with no errors. Visit it in a browser and confirm the default Next.js starter page renders. Stop the server (Ctrl+C) once confirmed.

- [ ] **Step 4: Note the generated `app/globals.css` Tailwind setup**

Open `app/globals.css` and note whether the scaffold generated `@import "tailwindcss";` (Tailwind v4) or the older `@tailwind base; @tailwind components; @tailwind utilities;` (Tailwind v3) directives. Task 7 appends custom CSS below whichever the scaffold generated — do not replace it.

---

### Task 2: Git setup — scaffold to `main`, GitHub repo, `peer-code-review` branch

> **Checkpoint:** this task creates a GitHub repo and pushes to it — confirm with Nick before running Steps 3–5.

**Files:**
- No new files — this is git plumbing on the Task 1 scaffold.

**Interfaces:**
- Produces: a `main` branch containing only the bare scaffold, and a `peer-code-review` branch (checked out) where all subsequent tasks commit their work.

- [ ] **Step 1: Initialize git and commit the scaffold**

Run (from `E:\dev\10-byu-cursos\sacrament-meetings`):
```bash
git init
git add .
git commit -m "Initial Next.js scaffold"
git branch -M main
```
Expected: `git log --oneline` shows exactly one commit.

- [ ] **Step 2: Check GitHub CLI auth**

Run: `gh auth status`
Expected: shows an authenticated account. If not authenticated, stop and ask Nick to run `gh auth login` himself.

- [ ] **Step 3: Create the GitHub repo (confirm with Nick first)**

Run:
```bash
gh repo create sacrament-meetings --public --source=. --remote=origin
```

- [ ] **Step 4: Push the scaffold to `main`**

Run: `git push -u origin main`
Expected: push succeeds; the GitHub repo's `main` branch shows only the scaffold commit.

- [ ] **Step 5: Create and switch to `peer-code-review`**

Run:
```bash
git checkout -b peer-code-review
git branch
```
Expected: `peer-code-review` is listed with a `*` marking it as the current branch.

---

### Task 3: Types and i18n dictionary

**Files:**
- Create: `lib/types.ts`
- Create: `lib/i18n/en.ts`

**Interfaces:**
- Produces:
  - `MeetingType = 'testimony' | 'regular' | 'stake' | 'general'`
  - `Hymn { number: number; title: string }`
  - `ProgramItem = { type: 'speaker'; name: string; topic: string } | { type: 'musical-number'; performer: string; title?: string }`
  - `WardBusinessItem { description: string }`
  - `SacramentMeeting { id, date, meetingType, presiding, conducting, announcements?, openingHymn, openingPrayer, wardBusiness, stakeBusiness, sacramentHymn, program, closingHymn, closingPrayer }`
  - `dictionary` (flat string map) and `t(key: DictionaryKey): string` from `lib/i18n/en.ts`

- [ ] **Step 1: Write `lib/types.ts`**

```ts
export type MeetingType = 'testimony' | 'regular' | 'stake' | 'general';

export interface Hymn {
  number: number;
  title: string;
}

export type ProgramItem =
  | { type: 'speaker'; name: string; topic: string }
  | { type: 'musical-number'; performer: string; title?: string };

export interface WardBusinessItem {
  description: string;
}

export interface SacramentMeeting {
  id: number;
  date: string; // ISO date string: 'YYYY-MM-DD'
  meetingType: MeetingType;
  presiding: string;
  conducting: string;
  announcements?: string[];
  openingHymn: Hymn;
  openingPrayer: string;
  wardBusiness: WardBusinessItem[];
  stakeBusiness: boolean;
  sacramentHymn: Hymn;
  program: ProgramItem[];
  closingHymn: Hymn;
  closingPrayer: string;
}
```

- [ ] **Step 2: Write `lib/i18n/en.ts`**

```ts
export const dictionary = {
  'nav.home': 'Home',
  'nav.meetings': 'Meetings',
  'nav.current': "This Week's Meeting",
  'meeting.announcements': 'Announcements',
  'meeting.openingHymn': 'Opening Hymn',
  'meeting.openingPrayer': 'Opening Prayer',
  'meeting.wardBusiness': 'Ward Business',
  'meeting.stakeBusiness': 'Stake business was conducted in this meeting.',
  'meeting.sacramentHymn': 'Sacrament Hymn',
  'meeting.program': 'Speakers & Musical Numbers',
  'meeting.closingHymn': 'Closing Hymn',
  'meeting.closingPrayer': 'Closing Prayer',
  'meeting.presiding': 'Presiding',
  'meeting.conducting': 'Conducting',
  'meeting.print': 'Print Program',
  'meeting.speaker': 'Speaker',
  'meeting.musicalNumber': 'Musical Number',
  'meetingType.testimony': 'Fast & Testimony Meeting',
  'meetingType.regular': 'Regular Sacrament Meeting',
  'meetingType.stake': 'Stake Conference',
  'meetingType.general': 'General Conference',
  'list.title': 'All Meetings',
  'list.viewDetails': 'View Program',
  'home.heading': 'Plan and Review Sacrament Meetings',
  'home.subheading':
    'Manage agendas, track speakers and hymns, and print programs for your ward.',
  'home.cta': 'View Meetings',
} as const;

export type DictionaryKey = keyof typeof dictionary;

export function t(key: DictionaryKey): string {
  return dictionary[key];
}
```

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0.

- [ ] **Step 4: Commit**

```bash
git add lib/types.ts lib/i18n/en.ts
git commit -m "Add SacramentMeeting types and i18n string dictionary"
```

---

### Task 4: In-memory data module

**Files:**
- Create: `lib/meetings-db.ts`

**Interfaces:**
- Consumes: `SacramentMeeting` from `lib/types.ts` (Task 3)
- Produces:
  - `getMeetings(date?: string): Promise<SacramentMeeting[]>`
  - `getMeetingById(id: number): Promise<SacramentMeeting | undefined>`
  - `getCurrentMeeting(): Promise<SacramentMeeting | undefined>`

- [ ] **Step 1: Write `lib/meetings-db.ts`**

```ts
import type { SacramentMeeting } from './types';

// Async on purpose: swapping this for a real database later only means
// changing this file — every caller already awaits these functions.

const meetings: SacramentMeeting[] = [
  {
    id: 1,
    date: '2026-06-14',
    meetingType: 'regular',
    presiding: 'Bishop Daniel Reyes',
    conducting: 'First Counselor Mark Ito',
    announcements: [
      'Ward campout moved to July 25',
      'Temple recommend interviews this week',
    ],
    openingHymn: { number: 19, title: 'We Thank Thee, O God, for a Prophet' },
    openingPrayer: 'Sister Alvarez',
    wardBusiness: [
      { description: 'Sustaining of Brother Kim as Elders Quorum secretary' },
    ],
    stakeBusiness: false,
    sacramentHymn: { number: 173, title: 'While of These Emblems We Partake' },
    program: [
      { type: 'speaker', name: 'Sister Johnson', topic: 'Faith in Jesus Christ' },
      { type: 'musical-number', performer: 'Primary Children', title: 'I Am a Child of God' },
      { type: 'speaker', name: 'Brother Lee', topic: 'Enduring to the End' },
    ],
    closingHymn: { number: 85, title: 'How Firm a Foundation' },
    closingPrayer: 'Brother Nguyen',
  },
  {
    id: 2,
    date: '2026-06-21',
    meetingType: 'testimony',
    presiding: 'Bishop Daniel Reyes',
    conducting: 'Second Counselor Priya Patel',
    announcements: ['Fast offerings due to the bishop by Friday'],
    openingHymn: { number: 30, title: 'Come, Come, Ye Saints' },
    openingPrayer: 'Brother Osei',
    wardBusiness: [],
    stakeBusiness: false,
    sacramentHymn: { number: 169, title: "'Tis Sweet to Sing the Matchless Love" },
    program: [],
    closingHymn: { number: 152, title: 'God Be with You Till We Meet Again' },
    closingPrayer: 'Sister Marsh',
  },
  {
    id: 3,
    date: '2026-06-28',
    meetingType: 'general',
    presiding: 'Bishop Daniel Reyes',
    conducting: 'First Counselor Mark Ito',
    announcements: ['Building closed for cleaning Monday'],
    openingHymn: { number: 2, title: 'The Spirit of God' },
    openingPrayer: 'Sister Choi',
    wardBusiness: [],
    stakeBusiness: false,
    sacramentHymn: { number: 175, title: 'O God, the Eternal Father' },
    program: [{ type: 'speaker', name: 'General Conference broadcast', topic: 'N/A' }],
    closingHymn: { number: 5, title: 'High on the Mountain Top' },
    closingPrayer: 'Brother Wallace',
  },
  {
    id: 4,
    date: '2026-07-05',
    meetingType: 'regular',
    presiding: 'Bishop Daniel Reyes',
    conducting: 'First Counselor Mark Ito',
    announcements: [
      'Youth activity Wednesday at 6pm',
      'New family moving in on Birch St, meals sign-up in foyer',
    ],
    openingHymn: { number: 7, title: 'Israel, Israel, God Is Calling' },
    openingPrayer: 'Brother Kim',
    wardBusiness: [
      { description: 'Release of Sister Tran as Relief Society secretary' },
      { description: 'Sustaining of Sister Ford as Relief Society secretary' },
    ],
    stakeBusiness: false,
    sacramentHymn: { number: 193, title: 'In Humility, Our Savior' },
    program: [
      { type: 'speaker', name: 'Brother Alvarez', topic: 'The Atonement of Jesus Christ' },
      { type: 'musical-number', performer: 'Sister Ford', title: 'Love One Another' },
      { type: 'speaker', name: 'Sister Wallace', topic: 'Ministering to One Another' },
    ],
    closingHymn: { number: 301, title: 'I Am a Child of God' },
    closingPrayer: 'Sister Patel',
  },
  {
    id: 5,
    date: '2026-07-12',
    meetingType: 'stake',
    presiding: 'Stake President Harold Ferreira',
    conducting: 'Stake President Harold Ferreira',
    announcements: ['Stake conference broadcast to all wards'],
    openingHymn: { number: 19, title: 'We Thank Thee, O God, for a Prophet' },
    openingPrayer: 'Sister Nguyen',
    wardBusiness: [],
    stakeBusiness: true,
    sacramentHymn: { number: 169, title: "'Tis Sweet to Sing the Matchless Love" },
    program: [
      { type: 'speaker', name: 'Stake President Harold Ferreira', topic: 'Building Zion Together' },
    ],
    closingHymn: { number: 152, title: 'God Be with You Till We Meet Again' },
    closingPrayer: 'Brother Choi',
  },
];

export async function getMeetings(date?: string): Promise<SacramentMeeting[]> {
  const sorted = [...meetings].sort((a, b) => a.date.localeCompare(b.date));
  if (date) {
    return sorted.filter((meeting) => meeting.date === date);
  }
  return sorted;
}

export async function getMeetingById(id: number): Promise<SacramentMeeting | undefined> {
  return meetings.find((meeting) => meeting.id === id);
}

// "Current" = the most recent meeting on or before today, falling back to the
// earliest meeting if every seed date is still in the future. With this static
// seed data, once real time passes the last seed date (2026-07-12), this will
// keep returning that last meeting -- expected for temporary in-memory data,
// not a bug (a real database would just have new rows added weekly).
export async function getCurrentMeeting(): Promise<SacramentMeeting | undefined> {
  const all = await getMeetings();
  const todayISO = new Date().toISOString().slice(0, 10);
  const pastOrToday = all.filter((meeting) => meeting.date <= todayISO);
  if (pastOrToday.length > 0) {
    return pastOrToday[pastOrToday.length - 1];
  }
  return all[0];
}
```

- [ ] **Step 2: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0. (Functional correctness is verified end-to-end in Task 5 via the API routes — this module has no standalone CLI entry point of its own.)

- [ ] **Step 3: Commit**

```bash
git add lib/meetings-db.ts
git commit -m "Add in-memory meetings data module with async query functions"
```

---

### Task 5: API routes

**Files:**
- Create: `app/api/meetings/route.ts`
- Create: `app/api/meetings/[id]/route.ts`

**Interfaces:**
- Consumes: `getMeetings(date?: string): Promise<SacramentMeeting[]>`, `getMeetingById(id: number): Promise<SacramentMeeting | undefined>` from `lib/meetings-db.ts` (Task 4)
- Produces: `GET /api/meetings` (optional `?date=`), `GET /api/meetings/[id]` (200/400/404) — consumed by pages in Tasks 11 and 13.

- [ ] **Step 1: Write `app/api/meetings/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server';
import { getMeetings } from '@/lib/meetings-db';
import type { SacramentMeeting } from '@/lib/types';

export async function GET(request: NextRequest): Promise<NextResponse<SacramentMeeting[]>> {
  const date = request.nextUrl.searchParams.get('date') ?? undefined;
  const meetings = await getMeetings(date);
  return NextResponse.json(meetings);
}
```

- [ ] **Step 2: Write `app/api/meetings/[id]/route.ts`**

```ts
import { NextResponse } from 'next/server';
import { getMeetingById } from '@/lib/meetings-db';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params;
  const numericId = Number(id);

  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: 'Invalid meeting id' }, { status: 400 });
  }

  const meeting = await getMeetingById(numericId);

  if (!meeting) {
    return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
  }

  return NextResponse.json(meeting);
}
```

- [ ] **Step 3: Start the dev server in the background**

Run: `yarn dev` (background). Wait for `Ready` in the output before continuing. This server stays up for the rest of the plan — later tasks reuse it and only mention restarting if it isn't running.

- [ ] **Step 4: Verify all API status codes and payloads**

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings
# Expected: 200

curl -s http://localhost:3000/api/meetings | head -c 200
# Expected: JSON array starting with [{"id":1,"date":"2026-06-14",...

curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3000/api/meetings?date=2026-07-05"
# Expected: 200

curl -s "http://localhost:3000/api/meetings?date=2026-07-05"
# Expected: JSON array with exactly one meeting, "id":4

curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/1
# Expected: 200

curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/abc
# Expected: 400

curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/9999
# Expected: 404
```

- [ ] **Step 5: Commit**

```bash
git add app/api
git commit -m "Add GET /api/meetings and /api/meetings/[id] routes"
```

---

### Task 6: Header, Footer, NavLinks

**Files:**
- Create: `components/Header.tsx`
- Create: `components/Footer.tsx`
- Create: `components/NavLinks.tsx`

**Interfaces:**
- Consumes: `t(key: DictionaryKey): string` from `lib/i18n/en.ts` (Task 3)
- Produces: `Header`, `Footer`, `NavLinks` default exports — consumed by `app/layout.tsx` in Task 7.

- [ ] **Step 1: Write `components/NavLinks.tsx`**

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t } from '@/lib/i18n/en';

const links = [
  { href: '/', label: t('nav.home') },
  { href: '/meetings', label: t('nav.meetings') },
  { href: '/meetings/current', label: t('nav.current') },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="bg-slate-900">
      <ul className="mx-auto flex max-w-4xl gap-4 px-4 py-2 text-sm">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={
                  isActive
                    ? 'font-semibold text-white underline'
                    : 'text-slate-300 hover:text-white'
                }
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 2: Write `components/Header.tsx`**

```tsx
import Link from 'next/link';
import NavLinks from './NavLinks';

const WARD_NAME = 'Riverside Ward';

export default function Header() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="bg-slate-800 text-white">
      <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="text-lg font-semibold">
          {WARD_NAME}
        </Link>
        <p className="text-sm text-slate-300">{today}</p>
      </div>
      <NavLinks />
    </header>
  );
}
```

- [ ] **Step 3: Write `components/Footer.tsx`**

```tsx
export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
      <p>Sacrament Meeting Planner &mdash; built for WDD 430</p>
    </footer>
  );
}
```

- [ ] **Step 4: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0. (Visual/active-link verification happens in Task 7, once these are wired into the root layout and rendered.)

- [ ] **Step 5: Commit**

```bash
git add components/Header.tsx components/Footer.tsx components/NavLinks.tsx
git commit -m "Add Header, Footer, and NavLinks components"
```

---

### Task 7: Root layout — font and composition

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `Header`, `Footer` default exports (Task 6)
- Produces: root `<html>`/`<body>` shell wrapping every route, with the `--font-lora` CSS variable available globally.

- [ ] **Step 1: Rewrite `app/layout.tsx`**

```tsx
import type { Metadata } from 'next';
import { Lora } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.css';

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
});

export const metadata: Metadata = {
  title: 'Sacrament Meeting Planner',
  description: 'Plan, manage, and print sacrament meeting programs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lora.variable}>
      <body className="min-h-screen bg-white text-slate-900">
        <Header />
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Append custom CSS to `app/globals.css`**

Leave the scaffold's existing Tailwind import/directives (from Task 1, Step 4) untouched. Append this to the end of the file:

```css
h1, h2, h3, h4 {
  font-family: var(--font-lora), serif;
}

@media print {
  header, footer, nav {
    display: none !important;
  }
  .no-print {
    display: none !important;
  }
}
```

- [ ] **Step 3: Verify in the browser**

With the dev server running (from Task 5), visit `http://localhost:3000`. Expected: "Riverside Ward" + today's date in the header, nav row below it with "Home" bold/underlined (active), "Meetings", and "This Week's Meeting" links, footer at the bottom, and any heading text rendering in the serif Lora font (visibly different from the body's sans-serif text).

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "Wire Header/Footer into root layout, load Lora font, add print styles"
```

---

### Task 8: Hero image and landing page

**Files:**
- Create: `public/meetinghouse.svg`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `t(key: DictionaryKey): string` from `lib/i18n/en.ts` (Task 3)
- Produces: the `/` route content (no exports consumed by other tasks).

- [ ] **Step 1: Write `public/meetinghouse.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" role="img" aria-labelledby="meetinghouseTitle meetinghouseDesc">
  <title id="meetinghouseTitle">Ward meetinghouse illustration</title>
  <desc id="meetinghouseDesc">A simple flat illustration of a church meetinghouse with a steeple.</desc>
  <rect width="640" height="400" fill="#eef2f7" />
  <polygon points="300,20 320,60 280,60" fill="#94a3b8" stroke="#334155" stroke-width="3" />
  <rect x="285" y="60" width="30" height="60" fill="#ffffff" stroke="#334155" stroke-width="3" />
  <polygon points="120,200 320,90 520,200" fill="#94a3b8" stroke="#334155" stroke-width="4" />
  <rect x="120" y="200" width="400" height="140" fill="#ffffff" stroke="#334155" stroke-width="4" />
  <rect x="290" y="250" width="60" height="90" fill="#334155" />
  <rect x="165" y="230" width="45" height="50" fill="#bfdbfe" stroke="#334155" stroke-width="3" />
  <rect x="430" y="230" width="45" height="50" fill="#bfdbfe" stroke="#334155" stroke-width="3" />
</svg>
```

- [ ] **Step 2: Rewrite `app/page.tsx`**

```tsx
import Image from 'next/image';
import Link from 'next/link';
import { t } from '@/lib/i18n/en';

export default function HomePage() {
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <Image
        src="/meetinghouse.svg"
        alt="Illustration of a church meetinghouse with a steeple"
        width={640}
        height={400}
        priority
      />
      <h1 className="text-3xl font-bold">{t('home.heading')}</h1>
      <p className="max-w-xl text-slate-600">{t('home.subheading')}</p>
      <Link
        href="/meetings"
        className="rounded bg-slate-800 px-5 py-2 font-semibold text-white hover:bg-slate-700"
      >
        {t('home.cta')}
      </Link>
    </section>
  );
}
```

- [ ] **Step 3: Verify in the browser**

Visit `http://localhost:3000`. Expected: the meetinghouse illustration renders at 640x400 with no layout shift, heading and subheading text below it, and a "View Meetings" button that navigates to `/meetings` (will 404 until Task 11 — that's expected right now).

- [ ] **Step 4: Commit**

```bash
git add public/meetinghouse.svg app/page.tsx
git commit -m "Add hero SVG illustration and landing page content"
```

---

### Task 9: `getBaseUrl` helper and MeetingCard

**Files:**
- Create: `lib/get-base-url.ts`
- Create: `components/MeetingCard.tsx`

**Interfaces:**
- Consumes: `SacramentMeeting` from `lib/types.ts` (Task 3), `t(key: DictionaryKey): string` from `lib/i18n/en.ts` (Task 3)
- Produces: `getBaseUrl(): string` (reused in Tasks 11 and 13), `MeetingCard({ meeting: SacramentMeeting })` default export (reused in Task 11).

- [ ] **Step 1: Write `lib/get-base-url.ts`**

```ts
// Server Components calling this app's own API routes need an absolute URL --
// relative fetch('/api/...') does not work from server-side code. Vercel sets
// VERCEL_URL automatically on every deployment; locally we fall back to the
// dev server's address.
export function getBaseUrl(): string {
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}
```

- [ ] **Step 2: Write `components/MeetingCard.tsx`**

```tsx
import Link from 'next/link';
import type { SacramentMeeting } from '@/lib/types';
import { t } from '@/lib/i18n/en';

const meetingTypeLabel: Record<SacramentMeeting['meetingType'], string> = {
  testimony: t('meetingType.testimony'),
  regular: t('meetingType.regular'),
  stake: t('meetingType.stake'),
  general: t('meetingType.general'),
};

export default function MeetingCard({ meeting }: { meeting: SacramentMeeting }) {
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
      <Link href={`/meetings/${meeting.id}`} className="mt-2 inline-block text-slate-800 underline">
        {t('list.viewDetails')}
      </Link>
    </li>
  );
}
```

Note the `T00:00:00` appended to the date string in `new Date(...)`: without it, `new Date('2026-07-05')` is parsed as UTC midnight, which can display as the *previous* day in negative-UTC-offset timezones. Appending a local time avoids that off-by-one-day bug.

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0. (Visual verification happens in Task 11, once `MeetingCard` is rendered in the meetings list.)

- [ ] **Step 4: Commit**

```bash
git add lib/get-base-url.ts components/MeetingCard.tsx
git commit -m "Add getBaseUrl helper and MeetingCard component"
```

---

### Task 10: Meetings section layout and loading state

**Files:**
- Create: `app/meetings/layout.tsx`
- Create: `app/meetings/loading.tsx`

**Interfaces:**
- Produces: nested layout wrapping every route under `/meetings/*`.

- [ ] **Step 1: Write `app/meetings/layout.tsx`**

```tsx
export default function MeetingsLayout({ children }: { children: React.ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}
```

- [ ] **Step 2: Write `app/meetings/loading.tsx`**

```tsx
export default function MeetingsLoading() {
  return <p className="text-slate-500">Loading meetings…</p>;
}
```

- [ ] **Step 3: Verify the build recognizes the new route segment**

Run: `yarn build`
Expected: build succeeds; the route output list includes `/meetings` and its children. (As the assignment notes, this loading state likely won't be visibly noticeable with in-memory data — that's expected, not a bug.)

- [ ] **Step 4: Commit**

```bash
git add app/meetings/layout.tsx app/meetings/loading.tsx
git commit -m "Add meetings section layout and loading state"
```

---

### Task 11: Meetings list page

**Files:**
- Create: `app/meetings/page.tsx`

**Interfaces:**
- Consumes: `getBaseUrl(): string` (Task 9), `MeetingCard({ meeting: SacramentMeeting })` (Task 9), `SacramentMeeting` (Task 3), `t(key: DictionaryKey): string` (Task 3)

- [ ] **Step 1: Write `app/meetings/page.tsx`**

```tsx
import MeetingCard from '@/components/MeetingCard';
import { getBaseUrl } from '@/lib/get-base-url';
import type { SacramentMeeting } from '@/lib/types';
import { t } from '@/lib/i18n/en';

async function fetchMeetings(): Promise<SacramentMeeting[]> {
  const res = await fetch(`${getBaseUrl()}/api/meetings`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to load meetings');
  }
  return res.json();
}

export default async function MeetingsPage() {
  const meetings = await fetchMeetings();

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">{t('list.title')}</h1>
      <ul className="space-y-4">
        {meetings.map((meeting) => (
          <MeetingCard key={meeting.id} meeting={meeting} />
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 2: Verify in the browser**

With the dev server running, visit `http://localhost:3000/meetings`. Expected: 5 meeting cards, sorted oldest-to-newest by date (2026-06-14 through 2026-07-12), each showing its meeting type label, formatted date, presiding officer, and a "View Program" link. Click one and confirm it navigates to `/meetings/<id>` (will 404 until Task 13 — expected right now).

- [ ] **Step 3: Commit**

```bash
git add app/meetings/page.tsx
git commit -m "Add meetings list page fetching from /api/meetings"
```

---

### Task 12: PrintButton and MeetingDetail

**Files:**
- Create: `components/PrintButton.tsx`
- Create: `components/MeetingDetail.tsx`

**Interfaces:**
- Consumes: `SacramentMeeting`, `ProgramItem` (Task 3), `t(key: DictionaryKey): string` (Task 3)
- Produces: `MeetingDetail({ meeting: SacramentMeeting })` default export — consumed by Task 13.

- [ ] **Step 1: Write `components/PrintButton.tsx`**

```tsx
'use client';

import { t } from '@/lib/i18n/en';

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print rounded border border-slate-400 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
    >
      {t('meeting.print')}
    </button>
  );
}
```

- [ ] **Step 2: Write `components/MeetingDetail.tsx`**

```tsx
import type { SacramentMeeting } from '@/lib/types';
import { t } from '@/lib/i18n/en';
import PrintButton from './PrintButton';

const meetingTypeLabel: Record<SacramentMeeting['meetingType'], string> = {
  testimony: t('meetingType.testimony'),
  regular: t('meetingType.regular'),
  stake: t('meetingType.stake'),
  general: t('meetingType.general'),
};

export default function MeetingDetail({ meeting }: { meeting: SacramentMeeting }) {
  const formattedDate = new Date(`${meeting.date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-500">
            {meetingTypeLabel[meeting.meetingType]}
          </p>
          <h1 className="text-2xl font-bold">{formattedDate}</h1>
        </div>
        <PrintButton />
      </header>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt className="font-semibold">{t('meeting.presiding')}</dt>
        <dd>{meeting.presiding}</dd>
        <dt className="font-semibold">{t('meeting.conducting')}</dt>
        <dd>{meeting.conducting}</dd>
      </dl>

      {meeting.announcements && meeting.announcements.length > 0 && (
        <section>
          <h2 className="font-semibold">{t('meeting.announcements')}</h2>
          <ul className="list-disc pl-5">
            {meeting.announcements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-semibold">{t('meeting.openingHymn')}</h2>
        <p>#{meeting.openingHymn.number} &mdash; {meeting.openingHymn.title}</p>
      </section>

      <section>
        <h2 className="font-semibold">{t('meeting.openingPrayer')}</h2>
        <p>{meeting.openingPrayer}</p>
      </section>

      {meeting.wardBusiness.length > 0 && (
        <section>
          <h2 className="font-semibold">{t('meeting.wardBusiness')}</h2>
          <ul className="list-disc pl-5">
            {meeting.wardBusiness.map((item) => (
              <li key={item.description}>{item.description}</li>
            ))}
          </ul>
        </section>
      )}

      {meeting.stakeBusiness && (
        <p className="italic text-slate-600">{t('meeting.stakeBusiness')}</p>
      )}

      <section>
        <h2 className="font-semibold">{t('meeting.sacramentHymn')}</h2>
        <p>#{meeting.sacramentHymn.number} &mdash; {meeting.sacramentHymn.title}</p>
      </section>

      {meeting.program.length > 0 && (
        <section>
          <h2 className="font-semibold">{t('meeting.program')}</h2>
          <ol className="list-decimal space-y-1 pl-5">
            {meeting.program.map((item, index) =>
              item.type === 'speaker' ? (
                <li key={index}>
                  {t('meeting.speaker')}: {item.name} &mdash; {item.topic}
                </li>
              ) : (
                <li key={index}>
                  {t('meeting.musicalNumber')}: {item.performer}
                  {item.title ? ` — ${item.title}` : ''}
                </li>
              )
            )}
          </ol>
        </section>
      )}

      <section>
        <h2 className="font-semibold">{t('meeting.closingHymn')}</h2>
        <p>#{meeting.closingHymn.number} &mdash; {meeting.closingHymn.title}</p>
      </section>

      <section>
        <h2 className="font-semibold">{t('meeting.closingPrayer')}</h2>
        <p>{meeting.closingPrayer}</p>
      </section>
    </article>
  );
}
```

`program` items use their array index as the React `key`. Normally a stable id is preferred, but this list is read-only and never reordered/mutated this week (mutation is explicitly a future stretch goal), so an index key is a safe, deliberate simplification here — not an oversight.

- [ ] **Step 3: Type-check**

Run: `yarn tsc --noEmit`
Expected: no output, exit code 0. (Visual verification happens in Task 13, once `MeetingDetail` is rendered on a real page.)

- [ ] **Step 4: Commit**

```bash
git add components/PrintButton.tsx components/MeetingDetail.tsx
git commit -m "Add PrintButton and MeetingDetail components"
```

---

### Task 13: Meeting detail page

**Files:**
- Create: `app/meetings/[id]/page.tsx`

**Interfaces:**
- Consumes: `getBaseUrl(): string` (Task 9), `MeetingDetail({ meeting: SacramentMeeting })` (Task 12), `SacramentMeeting` (Task 3)

- [ ] **Step 1: Write `app/meetings/[id]/page.tsx`**

```tsx
import { notFound } from 'next/navigation';
import MeetingDetail from '@/components/MeetingDetail';
import { getBaseUrl } from '@/lib/get-base-url';
import type { SacramentMeeting } from '@/lib/types';

async function fetchMeeting(id: string): Promise<SacramentMeeting | null> {
  const res = await fetch(`${getBaseUrl()}/api/meetings/${id}`, { cache: 'no-store' });
  if (!res.ok) {
    return null;
  }
  return res.json();
}

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meeting = await fetchMeeting(id);

  if (!meeting) {
    notFound();
  }

  return <MeetingDetail meeting={meeting} />;
}
```

Any non-200 response (400 for a malformed id, 404 for a missing meeting) is treated the same way here: the page renders Next.js's built-in 404 UI via `notFound()`. The API route itself still distinguishes 400 vs. 404 for direct API callers, which is what the assignment's checklist actually tests.

- [ ] **Step 2: Verify in the browser**

Visit `http://localhost:3000/meetings/1`. Expected: full agenda renders — announcements, opening hymn, opening prayer, ward business, sacrament hymn, the ordered program (2 speakers + 1 musical number, in that order), closing hymn, closing prayer, and a "Print Program" button. Click "Print Program" and confirm the browser's print preview hides the header/nav/footer/button and shows only the agenda. Visit `http://localhost:3000/meetings/9999` and confirm Next.js's 404 page renders.

- [ ] **Step 3: Commit**

```bash
git add app/meetings/[id]/page.tsx
git commit -m "Add meeting detail page with print mode"
```

---

### Task 14: Current-meeting redirect page

**Files:**
- Create: `app/meetings/current/page.tsx`

**Interfaces:**
- Consumes: `getCurrentMeeting(): Promise<SacramentMeeting | undefined>` from `lib/meetings-db.ts` (Task 4) — imported directly, not via fetch, since this page only computes an id and redirects (documented exception in Global Constraints).

- [ ] **Step 1: Write `app/meetings/current/page.tsx`**

```tsx
import { redirect } from 'next/navigation';
import { getCurrentMeeting } from '@/lib/meetings-db';

export default async function CurrentMeetingPage() {
  const meeting = await getCurrentMeeting();

  if (!meeting) {
    redirect('/meetings');
  }

  redirect(`/meetings/${meeting.id}`);
}
```

- [ ] **Step 2: Verify in the browser**

Visit `http://localhost:3000/meetings/current`. As of 2026-07-10 (today), the most recent seed meeting on or before today is dated 2026-07-05 (id 4), so expect a redirect to `/meetings/4`. (If you run this after 2026-07-12, it will redirect to `/meetings/5` instead and keep doing so indefinitely — that's the documented fallback behavior in `getCurrentMeeting`, not a bug.)

- [ ] **Step 3: Commit**

```bash
git add app/meetings/current/page.tsx
git commit -m "Add /meetings/current redirect to the most recent meeting"
```

---

### Task 15: Quality pass

**Files:**
- No new files — verification only. Fix anything `lint`/`build` flag before committing.

- [ ] **Step 1: Lint**

Run: `yarn lint`
Expected: no errors. Fix anything reported (most likely unused imports) before continuing.

- [ ] **Step 2: Build**

Run: `yarn build`
Expected: build succeeds with no type errors, and the route list includes `/`, `/meetings`, `/meetings/[id]`, `/meetings/current`, `/api/meetings`, `/api/meetings/[id]`.

- [ ] **Step 3: Full manual route checklist**

With `yarn dev` running, check every route from the assignment's own checklist:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings          # 200
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3000/api/meetings?date=2026-06-14"  # 200
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/1        # 200
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/abc      # 400
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/meetings/9999     # 404
```
Then in a browser: `/meetings` (list renders), `/meetings/1` (detail renders), `/meetings/current` (redirects per Task 14).

- [ ] **Step 4: Accessibility spot-check**

In the browser: Tab through the nav links and the "Print Program" button, confirming visible focus outlines and that every interactive element is reachable by keyboard alone. Confirm the hero image and any other images have meaningful `alt` text (already set in Task 8). Confirm heading order is logical (one `<h1>` per page, `<h2>`s nested under it — already the case in `MeetingDetail` and `MeetingsPage`).

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "Fix lint/build issues found during quality pass"
```
(Skip this step if Steps 1–4 found nothing to fix.)

---

### Task 16: Push, PR, and Vercel preview

> **Checkpoint:** every step here is externally visible (GitHub push, PR, Vercel project link) — confirm with Nick before running.

**Files:**
- No new files.

- [ ] **Step 1: Push `peer-code-review`**

Run: `git push -u origin peer-code-review`
Expected: branch appears on GitHub.

- [ ] **Step 2: Link the project to Vercel**

Run: `vercel` (from the project root) and follow the prompts to link/create the Vercel project for this repo. Confirm with Nick before running, since it links his Vercel account to this new GitHub repo.

- [ ] **Step 3: Confirm branch auto-deploy**

After linking, push (or re-push) `peer-code-review` and check the Vercel dashboard's Deployments tab for an entry tagged `peer-code-review`. Copy that preview URL — not the production URL, which will just show the empty `main` scaffold.

- [ ] **Step 4: Open the PR (do not merge)**

Run:
```bash
gh pr create --base main --head peer-code-review --title "W2 Sacrament Meeting Planner" --body "$(cat <<'EOF'
## Summary
Sacrament Meeting Planner: typed data models, meetings list/detail/current routes, API routes, Tailwind styling, optimized font/image, and an i18n-ready string dictionary.

This PR is for code review only -- do not merge.
EOF
)"
```
Expected: PR created, `Files changed` tab shows only work from `peer-code-review` (the scaffold commit is common ancestor). Leave it open.

- [ ] **Step 5: Record the links**

Confirm with Nick the three links for Canvas submission: the GitHub repo URL, the PR URL from Step 4, and the Vercel preview URL from Step 3. Submitting them to Canvas and updating `team-membership.docx` is Nick's own action, outside this plan.
