import { Suspense } from 'react';
import { fetchTotalBooks, fetchOldestBook, fetchNewestBook } from '@/lib/db';

// ---------------------------------------------------------------------------
// STREAMING
// ---------------------------------------------------------------------------
// Without <Suspense>, a page waits for its SLOWEST await before sending any
// HTML to the browser -- the whole page blocks on the slowest piece, even if
// the rest was ready instantly.
//
// Wrapping a slow piece in <Suspense fallback={...}> lets Next.js send the
// fast parts of the page immediately, show the fallback in place of the slow
// part, and stream in the real content the moment it is ready -- without a
// full page reload. The server keeps the HTTP response open and pushes more
// HTML down the same connection as each piece finishes; that is why it's
// called "streaming".
//
// Open DevTools > Network > this document's request and watch the timing:
// the initial HTML arrives fast, then the request stays "downloading" while
// each stat below pops in over the next few seconds, each at its own pace.
//
// One more thing worth knowing: none of the three stat components below
// read cookies/headers/searchParams, so with nothing forcing this route to
// be dynamic, Next.js would happily run all three awaits *during the
// production build* and bake the fully-resolved HTML in -- `yarn build`
// would mark this route "○ Static" and `yarn start` would show everything
// at once, with no visible streaming at all. `force-dynamic` below is what
// keeps the awaits happening per-request, so the streaming is actually
// visible when you run a real production build, not just in `yarn dev`
// (which always re-renders everything per-request regardless).
export const dynamic = 'force-dynamic';

export default function StreamingPage() {
  return (
    <main className="p-8 max-w-xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold mb-2">Streaming</h1>
      <p className="text-gray-600 mb-4">
        Three stats below load independently. They do NOT all appear at once -- each streams in
        the moment its own (fake) database query finishes.
      </p>

      {/* Fastest: appears after ~1s */}
      <Suspense fallback={<StatSkeleton label="Total books" />}>
        <TotalBooksStat />
      </Suspense>

      {/* Slower: appears after ~2.5s, independently of the one above */}
      <Suspense fallback={<StatSkeleton label="Oldest book" />}>
        <OldestBookStat />
      </Suspense>

      {/* Slowest: appears after ~4s, without blocking the two above */}
      <Suspense fallback={<StatSkeleton label="Newest book" />}>
        <NewestBookStat />
      </Suspense>
    </main>
  );
}

// Each of these is its own async Server Component. Suspense only streams a
// piece independently when the slow `await` lives INSIDE a component that is
// wrapped in <Suspense> -- awaiting directly in the parent page (like
// app/db-connectivity/page.tsx does) blocks the whole page instead of
// streaming just one piece of it.

async function TotalBooksStat() {
  const total = await fetchTotalBooks();
  return <Stat label="Total books" value={String(total)} />;
}

async function OldestBookStat() {
  const book = await fetchOldestBook();
  return <Stat label="Oldest book" value={`${book.title} (${book.year})`} />;
}

async function NewestBookStat() {
  const book = await fetchNewestBook();
  return <Stat label="Newest book" value={`${book.title} (${book.year})`} />;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border rounded p-3">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function StatSkeleton({ label }: { label: string }) {
  return (
    <div className="border rounded p-3 animate-pulse">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-300">Loading…</p>
    </div>
  );
}
