---
status: complete
phase: 87-frontend-fixes
source: [87-VERIFICATION.md]
started: 2026-08-31T05:05:00Z
updated: 2026-08-31T05:20:00Z
---

## Current Test

[testing complete]

## Tests

### 1. ScrollToTop vs. PlayerDetailPage scrollIntoView ordering (UX-12 backstop)
expected: Open `/players/:id` on a mobile-width viewport and expand the Match History section — this fires `PlayerDetailPage.tsx:42`'s `scrollIntoView({ behavior: 'smooth', block: 'start' })`. Then navigate in from a different route (a PUSH, which fires `ScrollToTop`'s `window.scrollTo(0, 0)`) and expand it again. The two effects should not visibly fight: the page settles at the History section after the toggle-driven smooth scroll, with no competing hard jump back to the top.
result: pass
reported: "I went to /players/:id at mobile width, expanded Match History smooth-scrolls the section into view and it stays there."
note: |
  Confirmed by the user in a real browser — the one thing jsdom cannot observe. Reaching
  /players/:id is itself the PUSH that fires ScrollToTop's window.scrollTo(0, 0); expanding
  Match History afterwards is the state toggle that fires scrollIntoView. The section stayed
  where the smooth scroll put it, so the two effects did not fight.

  Consistent with code inspection: ScrollToTop keys on [location.key, navigationType] and
  fires only on navigation; the history effect keys on [isHistoryOpen] and fires only on the
  toggle, guarded by `if (isHistoryOpen)`. The trigger sets are disjoint — no single event
  fires both. On arrival isHistoryOpen is false, so scrollIntoView never runs on mount.

## Summary

total: 1
passed: 1
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
