'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

// Same idea as SearchBox: read the current URL, change ONE param (`page`),
// keep everything else (like `query`) untouched, and push the new URL. This
// keeps search + pagination state in sync through a single source of truth
// (the URL) instead of juggling separate pieces of React state that could
// drift out of sync with each other.
export default function Pagination({ totalPages }: { totalPages: number }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const currentPage = Number(searchParams.get('page')) || 1;

  function goToPage(page: number) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(page));
    replace(`${pathname}?${nextParams.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        className="border rounded px-3 py-1 disabled:opacity-30"
        disabled={currentPage <= 1}
        onClick={() => goToPage(currentPage - 1)}
      >
        Previous
      </button>
      <span className="text-sm text-gray-600">
        Page {currentPage} of {totalPages}
      </span>
      <button
        className="border rounded px-3 py-1 disabled:opacity-30"
        disabled={currentPage >= totalPages}
        onClick={() => goToPage(currentPage + 1)}
      >
        Next
      </button>
    </div>
  );
}
