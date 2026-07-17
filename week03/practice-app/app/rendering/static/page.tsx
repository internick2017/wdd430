// ---------------------------------------------------------------------------
// STATIC RENDERING (the default in the App Router)
// ---------------------------------------------------------------------------
// This page has no dynamic APIs (no cookies(), no headers(), no
// searchParams, no `fetch` with `cache: 'no-store'`), so Next.js renders it
// ONCE at build time and reuses that exact same HTML for every visitor,
// forever, until the app is built again.
//
// IMPORTANT: `yarn dev` does not show this clearly, because dev mode
// re-renders routes on every request for a better development experience.
// To actually see the static behavior:
//   1. yarn build   -> look at the route list at the end of the output.
//      This route is marked "○ (Static)".
//   2. yarn start    -> now reload this page a bunch of times. The
//      timestamp below never changes, because it was computed once, at
//      build time, not per request.
export default function StaticRenderingPage() {
  const builtAt = new Date().toISOString();

  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Static Rendering</h1>
      <p className="text-gray-600 mb-4">This timestamp was frozen the moment the app was built:</p>
      <p className="font-mono bg-gray-100 p-3 rounded">{builtAt}</p>
      <p className="text-gray-600 mt-4">
        In <code>yarn dev</code> this will actually change on reload (dev mode always re-renders
        for you). Run <code>yarn build &amp;&amp; yarn start</code> to see the real static
        behavior: the value stops changing.
      </p>
    </main>
  );
}
