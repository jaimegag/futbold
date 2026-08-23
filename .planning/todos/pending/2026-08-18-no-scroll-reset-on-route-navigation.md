---
created: 2026-08-18T00:00:00.000Z
title: No scroll reset on route navigation — every forward navigation inherits the previous page's scroll offset
area: frontend
resolves_phase: null
do_at: Its own small phase, or a frontend phase that can afford an app-wide navigation UAT pass. NOT a drive-by — see Caution; a naive fix regresses back navigation on every list page.
files:

  - frontend/src/App.tsx

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Navigating forward into a new page keeps the previous page's scroll offset, so the top of the
destination page is off-screen. Reported on the cup bracket "View" link → match detail path, but
it is **app-wide**: every route change is affected. The cup bracket is simply long enough to make
it obvious.

Found during Phase 82 UAT (2026-08-18) as `G-82-C` in
`.planning/milestones/v4.2-phases/82-frontend-ux-fixes/82-UAT.md`. Pre-existing and unrelated to what Phase 82
changed — UX-10 governs where the back link *lands*, not scroll offset.

## Cause

The app has no scroll handling on navigation at all. `grep -rn 'ScrollRestoration|ScrollToTop|window.scroll'`
over `frontend/src` returns only `PlayerDetailPage.tsx:42`'s unrelated in-page `scrollIntoView`.
React Router does not reset scroll on navigation by default.

## Fix shape

`App.tsx:35` uses `<BrowserRouter>` + `<Routes>` (not the data-router API), so `<ScrollRestoration>`
is **not available**. The fix is a small `ScrollToTop` effect component mounted inside the router.

## Caution — a blanket scroll-to-top is WRONG

Resetting scroll on *every* navigation would regress back navigation, where returning to a long
list at the user's previous position is the expected behavior. Phase 82 specifically made back
navigation return you to your origin page; scrolling that origin to the top on arrival would
undercut it.

The fix must distinguish PUSH from POP (`useNavigationType()` — reset on `PUSH`/`REPLACE`, preserve
on `POP`). Verify against a long list page (`/roster`, cup bracket) in both directions.
