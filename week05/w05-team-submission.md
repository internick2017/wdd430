# W05 Team: Project — Canvas text entry (draft)

Paste into Canvas (Team Meeting through Code Review Report). Skip the "Optional note" at the bottom.

---

## Team Meeting

Present: Nick Daniel Alejandro Granados Lares, Rodrigo Serdotte Freitas, and Osamagumwende Flourish Idahosa-Sunny.
Team leader: Nick Granados.
Next week's group leader: Osamagumwende Flourish Idahosa-Sunny (Sunny).

## Project Progress

Repository: https://github.com/SERDOTTE/priceright

Project board: https://github.com/users/SERDOTTE/projects/2/views/1

Sprint summary:
- Challenge: Integrating parallel feature branches without breaking master. PR #16 (orders/customers dashboard) and PR #17 (share-quote) both touch `orders/action.ts`, the orders pages, and navigation, so we had to plan merge order and keep both feature sets.
- Success: Authentication with Supabase is already on master (issue #2). Sunny advanced the orders/customers dashboard (PR #16, approved). Nick completed the share-quote MVP flow on PR #17 (issue #7) and reviewed #16 for the W05 code review.
- Insight: Approving a teammate's PR with documented non-blocking debt, then absorbing that cleanup after merging their branch into ours, unblocks the team faster than holding the merge for polish.

Carryover / board notes (as of 2026-07-29):
- Done / closed: #2 auth, #3 orders dashboard, #5 delete records, #6 order status (partial — status at create time).
- Open: #4 pricing sheet (Rodrigo), #7 share quote (Nick — PR #17 open), #8 cash flow, #9 drag-drop board (stretch).

## Individual Feature Pull Request

PR: https://github.com/SERDOTTE/priceright/pull/17

One-sentence summary: This PR implements unfinished sprint work for issue #7 — generating a public no-login quote link, customer view/approve on `/quote/[token]`, and related order/quote server actions (builds on the team's existing Supabase auth rather than adding a new auth provider).

## W05 Team: Code Review Report

Reviewed teammate PR: https://github.com/SERDOTTE/priceright/pull/16

(Review submitted on that PR; approval with notes: https://github.com/SERDOTTE/priceright/pull/16#pullrequestreview-4813765164)

---

## Optional note for Nick (do not paste)

- Local branch `feature/share-quote-page` may still be ahead of origin; pushing strengthens PR #17 for next week's review, but the remote PR already has meaningful share-quote code and is valid for this submission.
