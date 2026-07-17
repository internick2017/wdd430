import { fetchBooks } from '@/lib/db';

// ---------------------------------------------------------------------------
// DATABASE CONNECTIVITY
// ---------------------------------------------------------------------------
// This is a Server Component (no 'use client' at the top of the file), so
// this code only ever runs on the server, never in the visitor's browser.
// That is what lets it `await` a "database" call directly inside the
// component body -- a Client Component can never do that.
//
// Open DevTools > Network on this page and reload: you will NOT see a
// separate request for book data. The server already ran fetchBooks() and
// baked the result straight into the HTML it sent you. Compare that to a
// fetch() call made from client-side JavaScript, which WOULD show up as its
// own row in the Network tab.
//
// Worth noticing (connects to the Static/Dynamic Rendering demo next door):
// `yarn build` marks THIS route "○ (Static)", even though it awaits data.
// Awaiting something async doesn't make a route dynamic by itself -- only
// reading a Request-time API (cookies, headers, searchParams) does. Since
// nothing here depends on the specific visitor or request, Next.js can run
// fetchBooks() once, at build time, and reuse that HTML for everyone. That
// is very different from the Streaming demo, which awaits data too but is
// forced dynamic on purpose -- compare the two.
export default async function DbConnectivityPage() {
  // This line pauses rendering of this page for ~800ms (see lib/db.ts)
  // while it "talks to the database". See app/db-connectivity/loading.tsx
  // for what the visitor sees during that pause.
  const allBooks = await fetchBooks();

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Database Connectivity</h1>
      <p className="text-gray-600 mb-6">
        Loaded {allBooks.length} books with a single <code>await fetchBooks()</code> call inside
        a Server Component. Reload the page and watch for the ~800ms pause before anything
        appears -- that is <code>lib/db.ts</code> faking a real database round trip.
      </p>
      <ul className="space-y-1">
        {allBooks.map((book) => (
          <li key={book.id}>
            {book.title} — <span className="text-gray-500">{book.author}, {book.year}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
