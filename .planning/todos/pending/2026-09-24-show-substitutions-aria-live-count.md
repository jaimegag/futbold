---
created: 2026-09-24T00:00:00.000Z
title: "Show substitutions" toggle doesn't announce the hidden count to screen readers (104 UI-REVIEW #1)
area: frontend
resolves_phase: null
do_at: Any frontend phase touching MatchEventTimeline. Decide fix vs. accept as named residual.
files:

  - frontend/src/features/match/MatchEventTimeline.tsx

---

## Problem

On `/matches/:id`, unchecking "Show substitutions" changes the label to "Show substitutions (N)"
(`MatchEventTimeline.tsx:331`). Assistive tech reliably re-announces `aria-checked` on click, but not
necessarily the recomputed accessible name, so a screen-reader user may never hear how many
substitutions were hidden.

Found by `104-UI-REVIEW.md` (Top 3 Priority Fixes, #1). Named residual in
`.planning/v5.3-MILESTONE-AUDIT.md`.

## Fix

Add a visually-hidden `aria-live="polite"` span reporting "N substitutions hidden" next to the
checkbox row — or explicitly accept it as a residual given sighted-manager-primary usage. The
review's point is that it should be a decision, not an oversight.
