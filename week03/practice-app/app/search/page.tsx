import { fetchBooksPage, fetchBooksPageCount } from '@/lib/db';
import SearchBox from './search-box';
import Pagination from './pagination';

// ---------------------------------------------------------------------------
// SEARCH AND PAGINATION
// ---------------------------------------------------------------------------
// Both the search text and the current page live in the URL's query string
// (?query=...&page=...), NOT in React state (no useState here). Why put it
// in the URL instead?
//   - The page is bookmarkable/shareable -- send someone this exact URL and
//     they land on the same search + page you were looking at.
//   - Reloading the page keeps your place instead of resetting to page 1.
//   - The server can read `searchParams` directly and only fetch the data
//     for the current page -- no need to load everything and filter it in
//     the browser.
//
// This page.tsx is a Server Component. In this Next.js version, `params`
// and `searchParams` are Promises you must `await` -- the same pattern Nick
// already used for `params` in his sacrament-meetings `[id]` route.
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params.query ?? '';
  const currentPage = Number(params.page) || 1;

  // Both of these hit our fake "database" -- see lib/db.ts. In a real app
  // this would be one SQL query with LIMIT/OFFSET for the current page, and
  // a second COUNT(*) query (or one query returning both) for the page
  // count.
  const [pageOfBooks, totalPages] = await Promise.all([
    fetchBooksPage(query, currentPage),
    fetchBooksPageCount(query),
  ]);

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Search and Pagination</h1>
      <SearchBox />
      <ul className="space-y-1 my-4 min-h-[140px]">
        {pageOfBooks.length === 0 && (
          <li className="text-gray-400">No books match &quot;{query}&quot;.</li>
        )}
        {pageOfBooks.map((book) => (
          <li key={book.id}>
            {book.title} — <span className="text-gray-500">{book.author}, {book.year}</span>
          </li>
        ))}
      </ul>
      <Pagination totalPages={totalPages} />
    </main>
  );
}
