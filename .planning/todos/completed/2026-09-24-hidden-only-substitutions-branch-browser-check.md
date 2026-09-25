---
audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
resolves_phase: 106
---

## Problem

The D-08 hidden-only branch (`MatchEventTimeline.tsx:343`) renders when a match has only
substitution events and the toggle is off. `104-01-SUMMARY.md` calls it "unlikely reachable with
real data", and it is proven only by a vitest test — which confirms the JSX renders, not that its
muted styling and spacing read correctly next to the checkbox row. `104-UAT.md` did not exercise it.

Found by `104-UI-REVIEW.md` (Top 3 Priority Fixes, #2). Named residual in
`.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

## Fix

On a throwaway match, add only substitution events via "Edit events", uncheck
"Show substitutions", eyeball the message at 1280px and 390px, then remove the events. No existing local match is
known to have only substitution events.
