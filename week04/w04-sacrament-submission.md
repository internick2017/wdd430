# W04 Assignment: Sacrament Meeting Planner - Canvas Submission (Nick Granados)

> **How to use this file:** Everything below the line is written to paste straight into
> the Canvas text-entry box. Read it once, adjust the reflection in your own voice if you
> want, then delete this quoted note before submitting.

---

## Project Links

**GitHub repository:**
https://github.com/internick2017/sacrament-meetings

**Vercel production URL:**
https://sacrament-meetings-eta.vercel.app

## Reflection

This week I added create, edit, and delete for meetings on top of the Week 03 app, using Server Actions, error handling, and accessible server-side validation.

**Challenge I faced.** The biggest one came from my own database schema. My `meetings` table has a UNIQUE constraint on the `date` column (one sacrament meeting per day), which I had forgotten about. When I first tested the create form with a date that already had a meeting, Postgres rejected the insert with a unique-violation error (code 23505), and my `error.tsx` boundary caught it and showed the generic "Something went wrong" page. That was technically working, but it was the wrong experience: a duplicate date is a mistake the user can fix, not an unexpected server failure. I fixed it by detecting the 23505 error code inside the create and update actions and returning a field-level error under the date input ("A meeting already exists on this date") instead of re-throwing. This taught me the difference between an *expected*, correctable error (return it to the form) and an *unexpected* one (let the error boundary handle it), which is exactly the distinction this week was about. A second, smaller challenge was mapping the assignment's `app/meetings/...` paths onto my route-group structure from Week 03 (`(public)` and `(admin)`), which meant placing the error boundaries and the not-found page in the right segments so they actually catch the errors they should.

**Other work.** I replaced the Week 03 mutation stubs with live parameterized SQL (JSONB columns for the hymns, ward business, and speakers; a `text[]` column for announcements), validated the required fields with a Zod schema and `safeParse`, and made every form field accessible with a matching label, `aria-describedby`, and an `aria-live` error region so screen readers announce validation as it appears. Delete uses a confirmation dialog, and the edit page calls `notFound()` for a missing id.

**How I used AI.** I used AI as a tutor and pair-programmer while staying responsible for understanding and testing every line. Before the assignment I had it explain the Week 04 concepts (Server Actions, `revalidatePath`/`redirect`, the `error.tsx`/`not-found.tsx` split, and `aria-live` validation), anchored to my own code. During development it helped me write the parameterized SQL and the Zod schema and diagnose the duplicate-date error from the server logs. I verified everything myself: I tested the SQL directly against the database, ran `lint` and `build`, and clicked through create, edit, delete, and the not-found and duplicate-date paths in the browser before deploying.
