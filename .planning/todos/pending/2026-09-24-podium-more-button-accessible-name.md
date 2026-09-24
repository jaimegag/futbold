---
created: 2026-09-24T00:00:00.000Z
title: Podium "+N more" button has no accessible name carrying rank/card context (102 IN-02)
area: frontend
resolves_phase: null
do_at: Any frontend phase touching TopPerformersTable. Small, self-contained a11y polish.
files:

  - frontend/src/features/stats/TopPerformersTable.tsx

audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
---

## Problem

On `/stats`, each tied rank past 3 players shows a "+N more" button (`TopPerformersTable.tsx:130-137`).
Several identical "+N more" buttons can appear on one page, and none carries an `aria-label` or
`aria-controls` saying which card (Top Scorer / Top Assister) and which rank it expands. A
screen-reader user hears a list of indistinguishable buttons.

Found by 102 code review (IN-02) and 102-UI-REVIEW.md Pillar 6 (scored 3/4). Named residual in the
v5.3 milestone audit (`.planning/milestones/v5.3-MILESTONE-AUDIT.md`).

## Fix

Add an `aria-label` such as "Show 4 more top scorers tied at 5 goals", and optionally
`aria-controls`/`aria-expanded` pointing at the rank's name list.
