# Sacrament Meeting Planner — Design

Date: 2026-07-10
Course: WDD 430, W02 individual assignment
Status: Approved, ready for implementation plan

## Purpose

A Next.js app for bishoprics/branch leaders to plan and review sacrament meeting
agendas, and for members to view/print current and past programs. Covers typed
data models, reusable layouts, client-side navigation, optimized fonts/images,
Tailwind styling, and API routes — per the W02 assignment spec.

## Project location and toolchain

- New standalone git repo: `E:\dev\10-byu-cursos\sacrament-meetings`, matching
  Nick's established convention for BYU course repos (`cse210-csharp`,
  `cse340-node`, `cse341-web-services`, `priceright` all live under
  `E:\dev\10-byu-cursos\`). Not nested inside the `wdd430` notes repo.
  (Note: `wdd430` itself and `wdd430-portfolio` currently live under
  `E:\Users\nick_\Documents\Cursos\` instead — inconsistent with this
  convention, but left alone for now; fixing that is a separate cleanup,
  out of scope for this assignment.)
- `npx` / `npm exec` are broken on this machine (`npm error Class extends value
  undefined is not a constructor or null`, confirmed 2026-07-10). Use `yarn` for
  everything: `yarn create next-app`, `yarn dev`, `yarn lint`, `yarn build`.
- Stack: Next.js (App Router) + TypeScript + Tailwind CSS, per the assignment's
  `create-next-app` flags.

## Key decision: program item modeling (the assignment's reflection topic)

The assignment's example `types.ts` puts speakers and musical numbers in one
`speakers: SpeakerItem[]` array sharing a `{ name, topic, type }` shape. A
musical number doesn't really have a "topic," so that shape is a loose fit for
half of what it represents.

Considered alternatives:

- **A — copy the example as-is.** Fewest types, but `topic` is misused/unused
  on musical-number entries.
- **B — split into `speakers: Speaker[]` and `musicalNumbers: MusicalNumber[]`.**
  Clean per-type fields, matches how the requirements list them as separate
  bullets. But a real sacrament meeting program is order-sensitive — musical
  numbers are often interspersed between speakers — so two arrays lose the
  actual agenda order unless a `position`/`order` field is bolted back on.
- **C — one ordered array using a TypeScript discriminated union** (chosen):

  ```ts
  export type ProgramItem =
    | { type: 'speaker'; name: string; topic: string }
    | { type: 'musical-number'; performer: string; title?: string };
  ```

  Keeps a single ordered array (array order = program order, no extra field
  needed) while each variant only carries the fields relevant to it. This is
  the approach used in `lib/types.ts` and is the basis for the assignment's
  required "Reflection" writeup.

## Extensibility: in-memory data → future real database

`lib/meetings-db.ts` exposes `getMeetings(date?: string)` and
`getMeetingById(id: number)` as **async functions** (returning `Promise`s) even
though the current implementation just reads an in-memory array. Callers
(API routes) always `await` them. This means swapping in a real database later
only touches this one file — no component, page, or API route changes.

## Internationalization: string-dictionary now, URL routing later

Full locale-prefixed routing (e.g. `/en/meetings`, `/pt/meetings/[id]`) would
reshape every route the assignment explicitly requires (`/meetings`,
`/meetings/[id]`, `/meetings/current`, `/api/meetings`), risking mismatch with
what the rubric/peer-reviewer expects, for a Week 2 foundations assignment.

Instead: all user-facing UI strings (nav labels, section headings like
"Opening Hymn"/"Closing Prayer", print-view labels, etc.) live in a single
dictionary module (`lib/i18n/en.ts`) and are read through one small `t()`
helper, instead of being hardcoded inline in JSX. No locale switcher or
locale-prefixed routes yet. Adding a second language or real URL-based routing
(e.g. `next-intl`) later becomes a contained addition (new dictionary file +
a locale-selection mechanism) rather than a rewrite of every component.

## File / component / route structure

Follows the assignment's suggested structure, with the `ProgramItem` union
replacing its `SpeakerItem[]` example:

```
app/
  api/meetings/route.ts            GET /api/meetings (optional ?date=)
  api/meetings/[id]/route.ts       GET /api/meetings/[id] (400 bad id, 404 missing)
  meetings/layout.tsx              section layout + nav
  meetings/loading.tsx             route-level loading UI
  meetings/page.tsx                list, fetches /api/meetings
  meetings/current/page.tsx        redirect() to nearest Sunday's meeting
  meetings/[id]/page.tsx           detail + print mode, fetches /api/meetings/[id]
  globals.css
  layout.tsx                       root layout: font, Header, Footer
  page.tsx                         landing page with hero image

components/
  Header.tsx                       ward name + current date
  Footer.tsx
  NavLinks.tsx                     client component, usePathname active-link
  MeetingCard.tsx                  summary card, links to detail
  MeetingDetail.tsx                full agenda, walks ProgramItem[] in order

lib/
  types.ts                         MeetingType, Hymn, ProgramItem, SacramentMeeting, etc.
  meetings-db.ts                   in-memory data, async getMeetings/getMeetingById
  i18n/en.ts                       UI string dictionary + t() helper
```

Pages fetch through the API routes (`fetch('/api/meetings')`,
`fetch('/api/meetings/[id]')`) rather than importing `lib/meetings-db.ts`
directly, per the assignment's explicit instruction.

## Content decisions

- **Sample data**: 5+ meetings in `lib/meetings-db.ts` spanning all four
  `MeetingType`s (testimony, regular, stake, general), using real well-known
  hymn titles/numbers (public domain) for believable content.
- **Hero image**: a simple self-contained SVG illustration (e.g. a plain
  meetinghouse/chapel icon) rendered via `next/image` with explicit
  `width`/`height`/`alt` — avoids sourcing a licensed photo.
- **Font**: one Google Font via `next/font/google` (e.g. `Lora` for headings,
  paired with a default sans for body text).

## Collaboration workflow

Built in reviewable chunks, each explained (what/why/how it connects) before
moving on, per the course's AI policy and our standing transparency rule:

1. Scaffold + git init (main branch) + `peer-code-review` branch
2. Types + data module + i18n dictionary
3. Shared components
4. Routes/pages + API routes wired to fetch from the API
5. Fonts, hero image, Tailwind polish, loading state
6. `yarn lint` / `yarn build` + manual route verification
7. Push `peer-code-review`, open PR to `main` (not merged), Vercel preview URL

Git/GitHub actions (repo creation, pushes, PR creation) are confirmed with
Nick before executing, since they're externally visible.

## Out of scope this week

- Real database/persistence (explicitly deferred by the assignment itself)
- Locale-prefixed routing / language switcher UI
- Mutation endpoints (POST/PUT/DELETE) — assignment marks these optional/stretch
