---
phase: 91-planning-hygiene-archive-policy-execution
reviewed: 2026-09-06T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - CLAUDE.md
  - scripts/__tests__/doc-links.test.sh
findings:
  critical: 0
  warning: 2
  info: 1
  total: 3
status: issues_found
---

# Phase 91: Code Review Report

**Reviewed:** 2026-09-06T00:00:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Phase 91's diff is documentation-only: a new `## Planning Directory Archive Policy` section in
`CLAUDE.md` (classification table + numbered close procedure + two "divergences from gsd-core"
notes) and two new `ALLOW_ABSENT` entries (`.planning/quick/`, `.planning/research/`) in
`scripts/__tests__/doc-links.test.sh`. No executable logic changed in the test script — only data
(the array) and comments.

I verified every checkable factual claim against the live repo rather than taking the prose at
face value:

- Ran `bash scripts/__tests__/doc-links.test.sh` against the current tree: **6 passed, 0 failed**,
  `SKIPPED_ALLOWED=4` (all four `ALLOW_ABSENT` entries, including the two new ones, are genuinely
  exercised by real citations in `CLAUDE.md`, `.planning/ROADMAP.md`, and a pending todo).
- Confirmed via `git check-ignore` that neither `.planning/quick/` nor `.planning/research/` is
  gitignored — so the new `ALLOW_ABSENT` entries are doing real work, not duplicating a rule
  `git check-ignore` already covers.
- Confirmed the "byte-identical" claim for the deleted `.planning/research/` copy: diffed all five
  files (`ARCHITECTURE.md`, `FEATURES.md`, `PITFALLS.md`, `STACK.md`, `SUMMARY.md`) against their
  pre-deletion blobs vs. the `.planning/milestones/v4.0-RESEARCH-*.md` copies — identical.
  Confirmed `.planning/ui-reviews/` is in fact gitignored by path (`.gitignore:44`).
  Confirmed `.planning/todos/completed/2026-08-17-...md` (cited by the new table's "stays live"
  row) actually exists and is cited elsewhere in `CLAUDE.md` as claimed.
- Cross-checked the classification table's claim to be a "closed enumeration" of every top-level
  `.planning/` entry against `git ls-tree HEAD .planning/` — one gap found (see WR-02).

No critical/blocker findings — nothing here is a correctness defect, security issue, or data-loss
risk; the two warnings are documentation-clarity gaps in an otherwise internally-consistent and
externally-verified policy section. Per the project's own calibration rule, I have not recommended
any new guards, checks, or hardening — both findings are "fix the words," not "add a check."

## Warnings

### WR-01: "Close procedure" step 2 doesn't reconcile with the `quick/` row's continuous-archival model

**File:** `CLAUDE.md:188` (table row) vs `CLAUDE.md:201` (close procedure step 2)
**Issue:** The classification table's `.planning/quick/` row states archival happens "the moment
each quick task's SUMMARY is written... so nothing waits for a milestone close." But the section
immediately below, titled "Close procedure — run these steps, in this order," has step 2: "Move or
delete each entry per the table above" — phrased as if every table row, including `quick/`, is
acted on uniformly at close time. A reader following the numbered close procedure literally will
look for something to archive under `.planning/quick/` at close and find it already empty (having
been archived earlier, per-task), with nothing in the close-procedure text flagging that this one
row is typically already a no-op by the time step 2 runs. This is confirmed by the actual history:
`git log --oneline -- .planning/quick/` shows the quick-task archival commit (`af6ca24`) came after
a quick-task file was added (`c45c070`), consistent with continuous archival, not close-gated
archival — but nothing in the "Close procedure" section calls that distinction out.
**Fix:** Add a short parenthetical to step 2, e.g.: "Move or delete each entry per the table above
(`.planning/quick/` is typically already empty here, having archived per-task rather than at
close — see its row)." One sentence resolves the ambiguity without adding any new mechanism.

### WR-02: Classification table has no row for `.planning/todos/` itself, only its two children

**File:** `CLAUDE.md:172-197`
**Issue:** The section is introduced as covering "every top-level `.planning/` entry, closed
enumeration," and the table gives standalone rows to `.planning/milestones/` and `.planning/phases/`
(both top-level directories). But `.planning/todos/` — also a top-level, git-tracked directory
(confirmed via `git ls-tree HEAD .planning/`) — has no row of its own; only its two children,
`.planning/todos/completed/` and `.planning/todos/pending/`, are enumerated. The two children's
verdicts happen to agree (both "stays live"), so no live decision is actually missing, but the
literal claim "every top-level entry" is not quite true as stated — a mechanical check against the
table would flag `.planning/todos/` as an entry with no matching row.
**Fix:** Either add a `.planning/todos/` row ("stays live — see its two children below for the
pending/completed split") or soften the section intro to "every top-level `.planning/` entry (and,
for `todos/`, its two children individually)" so the enumeration claim matches what's actually
enumerated.

## Info

### IN-01: `MIN_EXPECTED_PATHS` comment's "currently finds 71" is now off by 16, partly because of this diff

**File:** `scripts/__tests__/doc-links.test.sh:82-86` (comment, not touched by this diff)
**Issue:** The comment above `MIN_EXPECTED_PATHS` reads "The scan currently finds 71 concrete
paths." I measured the actual count at the pre-phase-91 commit (`e59cbfbe...^`, via a disposable
`git worktree`) at 80 — already stale before this phase — and at the current HEAD (after this
phase's `CLAUDE.md` additions, which introduce many new `.planning/...`-prefixed backtick paths in
the classification table) at 87. This comment predates the diff and the diff doesn't touch it, but
the diff is part of why the gap widened. The floor itself (40) is unaffected and the file's own
docstring says the number is illustrative ("leaving room for docs to shrink"), so this is
informational only — not a functional defect.
**Fix:** Optional, low priority: update "71" to the current count (or reword to "on the order of
70-90") next time this comment block is touched for another reason. Not worth a standalone commit.

---

_Reviewed: 2026-09-06T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
