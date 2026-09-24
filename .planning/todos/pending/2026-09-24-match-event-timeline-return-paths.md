---
created: 2026-09-24T00:00:00.000Z
title: MatchEventTimeline has grown to 5 render branches (104 REVIEW info)
area: frontend
resolves_phase: null
do_at: Only if MatchEventTimeline gains another state. No action needed until then.
files:

  - frontend/src/features/match/MatchEventTimeline.tsx

audit_acknowledged:
  milestone: v5.3
  at: 2026-09-24
---

## Problem

After Phase 104's hide-subs toggle, `MatchEventTimeline` has five separate early-return render
paths (empty, hidden-only, etc.). This is a maintainability note from `104-REVIEW.md` (info tier,
"no action required"), not a defect.

Named residual in `.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

## Fix

If another state is ever added, consider extracting the empty/hidden-only messages into a small
sub-component or a single state→message map instead of adding a sixth branch.
