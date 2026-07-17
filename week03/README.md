# Week 03 — Practice

Practice code for the **W03 Learning Activities** quiz topics: Database Connectivity,
Static and Dynamic Rendering, Streaming, Search and Pagination.

These are heavily-commented, hands-on demos, not a graded assignment. The goal is to
understand the concepts well enough to answer the quiz myself — no answers are written
down here on purpose.

## Running it

```bash
cd practice-app
yarn install   # first time only
yarn dev
```

Then open http://localhost:3000 and click through the four demos. Read the comment
block at the top of each file before (or after) clicking around.

## Seeing Static vs Dynamic rendering for real

`yarn dev` re-renders every route on every request (that's what makes hot reload work),
so the Static Rendering demo will look "dynamic" in dev mode too. To see the actual
difference:

```bash
yarn build
```

Look at the route list printed at the end — `/rendering/static` is marked `○ (Static)`,
`/rendering/dynamic` is marked `ƒ (Dynamic)`. Then run:

```bash
yarn start
```

and reload each page a few times. Only the dynamic one's timestamp changes.

## Map to the quiz topics

| Quiz topic                    | Demo route(s)                          | Key files |
| ------------------------------ | --------------------------------------- | --------- |
| Database Connectivity          | `/db-connectivity`                     | `lib/db.ts`, `app/db-connectivity/page.tsx` |
| Static and Dynamic Rendering   | `/rendering/static`, `/rendering/dynamic` | `app/rendering/*/page.tsx` |
| Streaming                      | `/streaming`                           | `app/streaming/page.tsx`, `app/db-connectivity/loading.tsx` |
| Search and Pagination          | `/search`                              | `app/search/page.tsx`, `search-box.tsx`, `pagination.tsx` |

## Notes on this Next.js version

This scaffold uses Next.js 16.2.10. Next 16 also ships a newer "Cache Components"
rendering model (opt-in via `cacheComponents: true` in `next.config.ts`), but that flag
is **not** enabled here, so everything above uses the classic model most course material
(and the official Next.js "Learn" dashboard tutorial, which this looks based on) still
teaches: `export const dynamic = 'force-dynamic'`, default static rendering, and
`<Suspense>` for streaming.
