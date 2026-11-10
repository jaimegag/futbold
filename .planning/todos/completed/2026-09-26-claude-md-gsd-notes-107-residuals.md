---
created: 2026-09-26T00:00:00.000Z
title: Fix four small inaccuracies in CLAUDE.md's GSD section (Phase 107 named residuals)
area: docs
do_at: Next time CLAUDE.md's "Claude Code / GSD Setup" section is edited (e.g. the next gsd-core upgrade re-check). Not worth a phase on its own — every item is wording-only and changes no routing rule.
files:
  - CLAUDE.md
---

## Problem

Phase 107 (v5.4) recorded these as NAMED RESIDUALS after its one gap-closure round (CLAUDE.md
calibration rule 2). Source: "Named residuals" in
`.planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md` — archived to
`.planning/milestones/v5.4-phases/107-gsd-core-notes-refresh/` at the v5.4 close.

Locate each item by content, not line number.

- **IN-01** — "Why it silently fails" item 2 opens with a bare `mode: interactive`. The rewrite
  dropped its source: it's the `mode` key in `.planning/config.json`.
- **IN-03** — the quick-tasks-migrate paragraph says the migrator repairs the header "onto the
  canonical schema". The target is specifically the `with-status` variant, which adds a `Status`
  column. That matters because the table-schema rule just above it forbids adding columns.
- **IN-04** — "`revert-phase` flips back only from an **exact** `Complete`" is imprecise. The gate
  is `/^complete$/i`: it matches the whole cell exactly but ignores case, so it also accepts
  `complete` and `COMPLETE`.
- **IN-05 remainder** — "`transition.md` is 718 lines" is a figure that drifts on every upgrade.
  Drop the number; keep "re-locate every fragment above by content, never by line number".

No action is needed for WR-03, the fifth residual. CLAUDE.md's "whose verification passed" wording is
accurate. The concern is upstream (`close_phase_todos` is unconditional prose in
`execute-phase.md`), and it was classified advisory-only.

## Fix

Make four wording edits in CLAUDE.md, then run `bash scripts/__tests__/doc-links.test.sh` in a clean
worktree (per the Archive Policy's step 4) before committing.

## Resolution

CLOSED at the v5.4 milestone close (2026-09-26), commit 512746cb. All four wording edits made; WR-03 needed none. The IN-03 claim was re-read against `markdown-table.cjs` `migrateQuickTasksTable` (1.14.0).
