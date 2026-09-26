---
created: 2026-09-25T00:00:00.000Z
title: Fix two misleading comments in MatchEventTimeline (106 REVIEW IN-01, IN-02)
area: frontend
do_at: Next time a phase touches MatchEventTimeline.tsx. Not worth reopening Phase 106 for, because its VERIFICATION.md covers this file and a comment edit alone would force re-verification.
files:
  - frontend/src/features/match/MatchEventTimeline.tsx
---

## Problem

Two Info-tier findings from `.planning/phases/106-match-timeline-substitution-accessibility-refactor/106-REVIEW.md`.
Neither is a behaviour defect.

- **IN-01 (`MatchEventTimeline.tsx:344-345`):** the comment "Rendered once at a stable position
  in the single render path below (D-03), so toggling never remounts checkboxRow or its live
  region" implies the pre-106 code remounted the row. It did not. Both old return branches were
  `<div>{checkboxRow}…</div>`, so React already reconciled the row to the same node by position.
  A future reader could conclude the old two-return structure was broken.
- **IN-02 (`MatchEventTimeline.tsx:263-271`):** the `/** MATCH-15/D-01/D-02 … */` doc block sits
  above `type TimelineMessageState` instead of `function TimelineMessage`, so editor hover shows it
  on the type, not the component.

## Fix

- IN-01: reword the comment to something like
  `// Rendered once at a fixed position in the single render path below (D-03). The old
  // two-return shape also reconciled to the same node; this makes that stability structural.`
- IN-02: move the `TimelineMessageState` type alias above the doc block, so the doc comment sits
  directly on `function TimelineMessage`.

These are comment-only edits, but the CLAUDE.md frontend gate still applies:
`cd frontend && npm run lint && npm run test && npm run build`.

## Resolution

CLOSED at the v5.4 milestone close (2026-09-26), commit f4c1098c. Comment-only; frontend lint, build and full vitest (528/528) green.
