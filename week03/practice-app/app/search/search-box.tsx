'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

// This has to be a Client Component ('use client') because it needs browser
// interactivity: it listens to onChange and reads the CURRENT url via
// useSearchParams(), a hook that only works on the client (the server
// already gets its own copy of the params as a prop in page.tsx -- see
// `searchParams` there).
//
// Typing pushes a NEW url via router.replace(), which re-runs SearchPage on
// the server with the new `query` -- WITHOUT a full page reload (Next.js's
// client-side router intercepts it). We debounce by hand with setTimeout so
// we don't trigger a server round trip on literally every keystroke, only
// after the user pauses typing for 300ms.
export default function SearchBox() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleChange(term: string) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1'); // any new search starts back at page 1
      if (term) {
        nextParams.set('query', term);
      } else {
        nextParams.delete('query');
      }
      replace(`${pathname}?${nextParams.toString()}`);
    }, 300);
  }

  return (
    <input
      className="border rounded px-3 py-2 w-full"
      placeholder="Search books by title or author..."
      defaultValue={searchParams.get('query')?.toString()}
      onChange={(e) => handleChange(e.target.value)}
    />
  );
}
