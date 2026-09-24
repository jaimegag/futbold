---
created: 2026-09-24T00:00:00.000Z
title: PerformerRank.place is exported but never read by rendered output (102 IN-03)
area: frontend
resolves_phase: null
do_at: Fold into any change to TopPerformersTable. Trivial cleanup.
files:

  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx

audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
---

## Problem

`PerformerRank.place` (`TopPerformersTable.tsx:19, 41`) is computed and exported, but the rendered
card never reads it — only `TopPerformersTable.test.tsx` does. Dead-but-harmless field.

Found by 102 code review (IN-03). Named residual in `.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

## Fix

Either render from it (if a place label is ever wanted) or drop it and adjust the tests that assert
on it.
