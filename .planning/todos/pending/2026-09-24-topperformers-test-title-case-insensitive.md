---
created: 2026-09-24T00:00:00.000Z
title: TopPerformersTable test title claims "case-insensitive" sort; localeCompare isn't strictly (102 IN-01)
area: frontend
resolves_phase: null
do_at: Fold into any change to TopPerformersTable.test.tsx. Wording nit.
files:

  - frontend/src/features/stats/TopPerformersTable.test.tsx

audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
---

## Problem

The test at `TopPerformersTable.test.tsx:77` is titled as asserting "case-insensitive" name sorting,
but `localeCompare` without `{ sensitivity: 'base' }` is not strictly case-insensitive. Ordering is
still deterministic; only the title overclaims.

Found by 102 code review (IN-01). Named residual in `.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

## Fix

Rename the test to describe what it actually proves, or pass `sensitivity: 'base'` in the
comparator if case-insensitivity is genuinely wanted (and red-check the test).
