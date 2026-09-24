---
created: 2026-09-24T00:00:00.000Z
title: "Only substitutions recorded — they're hidden." branch never checked in a real browser (104 UI-REVIEW #2)
area: frontend
resolves_phase: null
do_at: Next UAT session touching the match events timeline. One-off eyeball check, no code expected.
files:

  - frontend/src/features/match/MatchEventTimeline.tsx

---

## Problem

The D-08 hidden-only branch (`MatchEventTimeline.tsx:343`) renders when a match has only
substitution events and the toggle is off. `104-01-SUMMARY.md` calls it "unlikely reachable with
real data", and it is proven only by a vitest test — which confirms the JSX renders, not that its
muted styling and spacing read correctly next to the checkbox row. `104-UAT.md` did not exercise it.

Found by `104-UI-REVIEW.md` (Top 3 Priority Fixes, #2). Named residual in
`.planning/v5.3-MILESTONE-AUDIT.md`.

## Fix

On a throwaway match, add only substitution events via "Edit events", uncheck
"Show substitutions", eyeball the message at 1280px and 390px, then remove the events. No existing local match is
known to have only substitution events.
