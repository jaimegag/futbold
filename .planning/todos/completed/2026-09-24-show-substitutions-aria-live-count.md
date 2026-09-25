---
audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
resolves_phase: 106
---

## Problem

On `/matches/:id`, unchecking "Show substitutions" changes the label to "Show substitutions (N)"
(`MatchEventTimeline.tsx:331`). Assistive tech reliably re-announces `aria-checked` on click, but not
necessarily the recomputed accessible name, so a screen-reader user may never hear how many
substitutions were hidden.

Found by `104-UI-REVIEW.md` (Top 3 Priority Fixes, #1). Named residual in
`.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

## Fix

Add a visually-hidden `aria-live="polite"` span reporting "N substitutions hidden" next to the
checkbox row — or explicitly accept it as a residual given sighted-manager-primary usage. The
review's point is that it should be a decision, not an oversight.
