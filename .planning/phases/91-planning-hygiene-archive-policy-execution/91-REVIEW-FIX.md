---
phase: 91-planning-hygiene-archive-policy-execution
fixed_at: 2026-09-06T00:00:00Z
review_path: .planning/phases/91-planning-hygiene-archive-policy-execution/91-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 91: Code Review Fix Report

**Fixed at:** 2026-09-06T00:00:00Z
**Source review:** .planning/phases/91-planning-hygiene-archive-policy-execution/91-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (CR-01, WR-01, WR-02 — critical+warning scope; IN-01 and IN-02 out of scope
  for this run, `--all` was not passed)
- Fixed: 3
- Skipped: 0

All fixes are text corrections to `CLAUDE.md`'s `## Planning Directory Archive Policy` section
(around lines 172-233). No source/test code was touched, no new guards or checks were added, per
the phase's calibration rules and this run's constraints.

## Fixed Issues

### CR-01: `.planning/REQUIREMENTS.md` misclassified as "stays live"

**Files modified:** `CLAUDE.md`
**Commit:** `88ceb8a`
**Applied fix:** Split `.planning/REQUIREMENTS.md` out of the "Loose top-level files" row into its
own row with verdict `delete (per-milestone)`, citing commit `d5b5446` (the v4.3 close deletion)
and cross-referencing `doc-links.test.sh`'s `ALLOW_ABSENT` entry for the same fact from the other
direction. Removed `REQUIREMENTS.md` from the remaining "Loose top-level files" row's file list and
its "current milestone's active state" grouping text (now reads `ROADMAP.md`, `STATE.md` only).

### WR-01: `.planning/quick/` continuous-archival framing vs. close-procedure step 2 wording

**Files modified:** `CLAUDE.md`
**Commit:** `b999f0a`
**Applied fix:** Added a parenthetical to close-procedure step 2 clarifying that
`.planning/quick/` will typically already be empty by the time step 2 runs (it archives
continuously, task-by-task, not at close) — so finding nothing to move there is the expected
outcome, not a gap.

### WR-02: Closed enumeration omits `.planning/todos/` itself

**Files modified:** `CLAUDE.md`
**Commit:** `cbaa230`
**Applied fix:** Added an explicit `.planning/todos/` row (verdict `stays live (container)`) above
its two existing child rows (`.planning/todos/completed/`, `.planning/todos/pending/`), noting it
holds no files of its own and is decomposed into those two rows — so the "closed enumeration"
claim is now literally true for every directory git can represent, not just its known children.

## Verification

Ran `bash scripts/__tests__/doc-links.test.sh` inside a disposable `git worktree add --detach`
checkout of `HEAD` (commit `cbaa230`, after all three fixes), never against the live working tree —
per this phase's own lesson that a working tree is not a checkout. The worktree was removed
immediately after the run.

```
[scan set]      PASS: scan set is non-empty (12 files)
                PASS x3: excluded historical records still present
[non-vacuity]   PASS: extracted 88 concrete paths (floor 40)
[path existence] PASS: all 79 checkable cited paths resolve
                 (skipped 5 gitignored, 4 allow-listed)
Results: 6 passed, 0 failed
=== DOC-LINKS PASSED ===  (exit 0)
```

No new path citations were introduced by these fixes (all three findings corrected prose/verdicts
for paths already cited elsewhere in the same table), so the extracted-path count moved only from
87 (this review's baseline) to 88 — consistent with the one new literal path citation added by the
WR-02 `.planning/todos/` row.

Note: `workflow.use_worktrees` is `false` in `.planning/config.json` for this project (the
documented opt-out), so per the fixer's own execution rules, all three fixes above were edited and
committed directly on `main` in the main checkout — no fixer-owned worktree or temp branch was
created for the edit/commit portion of this run. The verification worktree above is separate: a
disposable, detached-HEAD checkout created solely to prove `doc-links.test.sh` passes from a clean
tree, and removed immediately after the run.

## Skipped Issues

None — all in-scope findings (CR-01, WR-01, WR-02) were fixed. IN-01 and IN-02 were out of scope
for this run (`fix_scope: critical+warning`) and are left for a future `--all` run or manual fix.

---

_Fixed: 2026-09-06T00:00:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
