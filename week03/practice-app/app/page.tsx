import Link from 'next/link';

const demos = [
  {
    href: '/db-connectivity',
    title: 'Database Connectivity',
    description: 'A Server Component awaiting a fake DB call directly in its body.',
  },
  {
    href: '/rendering/static',
    title: 'Static Rendering',
    description: 'Rendered once at build time — run `yarn build` to see it marked "○ Static".',
  },
  {
    href: '/rendering/dynamic',
    title: 'Dynamic Rendering',
    description: 'Rendered fresh per request — run `yarn build` to see it marked "ƒ Dynamic".',
  },
  {
    href: '/streaming',
    title: 'Streaming',
    description: 'Three independently-loading stats streamed in via <Suspense>.',
  },
  {
    href: '/search',
    title: 'Search and Pagination',
    description: 'Search text and page number both live in the URL, read by a Server Component.',
  },
];

// Plain index page, no data fetching of its own — this is the "static shell"
// every other demo hangs off of. See week03/README.md for how to run this
// and how each demo maps to a W03 Learning Activities topic.
export default function Home() {
  return (
    <main className="p-8 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">W03 Practice — Next.js Concepts</h1>
      <p className="text-gray-600 mb-6">
        Four small demos, one per W03 Learning Activities topic. Read the comments in each file,
        then click around and watch what actually happens (Network tab, and the{' '}
        <code>yarn build</code> output for the rendering pair).
      </p>
      <ul className="space-y-4">
        {demos.map((demo) => (
          <li key={demo.href} className="border rounded p-4">
            <Link href={demo.href} className="text-lg font-semibold text-blue-600 hover:underline">
              {demo.title}
            </Link>
            <p className="text-gray-600 text-sm mt-1">{demo.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
