// Special Next.js file convention: any route segment can have its own
// loading.tsx. Next.js automatically wraps page.tsx in a <Suspense> boundary
// using this component as the fallback -- route-level streaming for free,
// without writing <Suspense> yourself. Compare this to app/streaming/, where
// we place <Suspense> boundaries by hand for more fine-grained control over
// which pieces stream independently.
export default function Loading() {
  return (
    <main className="p-8 max-w-xl mx-auto">
      <p className="text-gray-400 animate-pulse">Loading books…</p>
    </main>
  );
}
