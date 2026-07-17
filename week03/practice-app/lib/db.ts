import { books, type Book } from './mock-data';

// ---------------------------------------------------------------------------
// DATABASE CONNECTIVITY (W03 topic 1)
// ---------------------------------------------------------------------------
// A real app doesn't hold its data in a JS array -- it lives in a database on
// another machine, so every query travels over the network. That round trip
// takes real time (milliseconds to seconds), which is why functions like
// this are `async` and callers `await` them, even though nothing here is
// truly "waiting" on a network yet.
//
// We fake that latency on purpose with `wait()` below, so the delay can
// actually be *felt* when a page calls these functions -- the same kind of
// delay a real `await sql\`SELECT * FROM books\`` call adds in production.
// This is the exact pattern Nick's teammate Sunny used for real in her
// sacrament-meetings project: same function signatures, same `await` calls
// in the pages that use them, only the inside of the function changed from
// "read a JS array" to "query Postgres" -- see lib/meetings-db.ts in that
// project for the real-database version of this same idea.

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchBooks(query?: string): Promise<Book[]> {
  await wait(800); // pretend this is a slow round trip to the database

  if (!query) return books;

  const q = query.toLowerCase();
  return books.filter(
    (book) => book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q)
  );
}

function filterByQuery(query: string): Book[] {
  if (!query) return books;
  const q = query.toLowerCase();
  return books.filter(
    (book) => book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q)
  );
}

// Used by the Search and Pagination demo (W03 topic 4). Notice this always
// returns 200 with a (possibly empty) slice of results -- it never throws or
// returns an error for "no matches", which is the correct behavior for a
// list endpoint (this is the exact bug we found missing in Sunny's
// /api/meetings?date= route during the W03 code review).
export async function fetchBooksPage(query: string, page: number, pageSize = 5): Promise<Book[]> {
  await wait(500);
  const filtered = filterByQuery(query);
  const start = (page - 1) * pageSize;
  return filtered.slice(start, start + pageSize);
}

export async function fetchBooksPageCount(query: string, pageSize = 5): Promise<number> {
  await wait(300);
  const filtered = filterByQuery(query);
  return Math.max(1, Math.ceil(filtered.length / pageSize));
}

// Three independently-slow queries for the Streaming demo (W03 topic 3).
// Different delays on purpose: wrapped in separate <Suspense> boundaries,
// each one should visibly "pop in" at a different time instead of the page
// waiting for all three before showing anything.
export async function fetchTotalBooks(): Promise<number> {
  await wait(1000);
  return books.length;
}

export async function fetchOldestBook(): Promise<Book> {
  await wait(2500);
  return [...books].sort((a, b) => a.year - b.year)[0];
}

export async function fetchNewestBook(): Promise<Book> {
  await wait(4000);
  return [...books].sort((a, b) => b.year - a.year)[0];
}
