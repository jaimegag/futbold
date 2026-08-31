---
status: testing
phase: 87-frontend-fixes
source: [87-VERIFICATION.md]
started: 2026-08-31T05:05:00Z
updated: 2026-08-31T05:05:00Z
---

## Current Test

number: 1
name: ScrollToTop's route-level reset does not fight PlayerDetailPage's in-page scrollIntoView
expected: |
  The two scroll effects do not visibly fight — the page settles at the History section
  after the toggle-driven smooth scroll, without a competing hard jump back to (0,0) from
  the route-level reset.
awaiting: user response

## Tests

### 1. ScrollToTop vs. PlayerDetailPage scrollIntoView ordering (UX-12 backstop)
expected: Open `/players/:id` on a mobile-width viewport and expand the Match History section — this fires `PlayerDetailPage.tsx:42`'s `scrollIntoView({ behavior: 'smooth', block: 'start' })`. Then navigate in from a different route (a PUSH, which fires `ScrollToTop`'s `window.scrollTo(0, 0)`) and expand it again. The two effects should not visibly fight: the page settles at the History section after the toggle-driven smooth scroll, with no competing hard jump back to the top.
result: [pending]

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps
