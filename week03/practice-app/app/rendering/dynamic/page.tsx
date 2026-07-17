// ---------------------------------------------------------------------------
// DYNAMIC RENDERING
// ---------------------------------------------------------------------------
// `export const dynamic = 'force-dynamic'` tells Next.js: do not try to
// pre-render this route at build time -- render it fresh on the server for
// EVERY incoming request, every time. This is what you want for pages that
// depend on request-specific things: the logged-in user, a live price, a
// search query, anything that must never be stale.
//
// Proof (same idea as the Static Rendering page, but the opposite result):
//   1. yarn build   -> this route is marked "ƒ (Dynamic)" in the route list,
//      instead of "○ (Static)".
//   2. yarn start   -> reload this page. The timestamp below is different
//      every single time, because the whole component function re-runs on
//      the server for each request.
export const dynamic = 'force-dynamic';

export default function DynamicRenderingPage() {
  const renderedAt = new Date().toISOString();

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Dynamic Rendering</h1>
      <p className="text-gray-600 mb-4">This timestamp is computed fresh on every request:</p>
      <p className="font-mono bg-gray-100 p-3 rounded">{renderedAt}</p>
      <p className="text-gray-600 mt-4">
        Reload -- the value above changes every time, in both <code>yarn dev</code> and a
        production build. Compare with the Static Rendering page, whose value only changes when
        you rebuild.
      </p>
    </main>
  );
}
