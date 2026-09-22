---
phase: 101-validation-backfill-planning-hygiene
plan: 02
subsystem: docs
tags: [claude-md, archive-policy, seeds, guard-suites]

# Dependency graph
requires:
  - phase: 91-planning-hygiene-archive-policy-execution
    provides: CLAUDE.md's Planning Directory Archive Policy section and its closed classification
      table, which this plan amends
provides:
  - Two `.planning/seeds/` classification rows (dormant `stays live`, resolved `archive`)
  - SEED-002 tracked under `.planning/milestones/seeds/` instead of `.planning/seeds/`
  - Both `archive-policy.test.sh` and `doc-links.test.sh` proven green over the exact committed
    change, run inside a throwaway git worktree created after the commit
affects: [DOC-17, future seed archivals, /gsd-complete-milestone at the v5.2 close]

# Actuals (#2632)
actuals:
  tokens: 800
  tasks: 2
  commits: 3
plan_head_before: a79d8ece2e1460331bff5cdee7f340e00cbbffad

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A closed classification table gives dormant and resolved instances of the same
      top-level `.planning/` entry distinct one-word-verdict rows instead of one row with two
      verdicts — the same shape as the existing `.planning/quick/`/unversioned-bucket precedent."

key-files:
  created:
    - .planning/milestones/seeds/SEED-002-global-matches-view-rework.md
  modified:
    - CLAUDE.md

key-decisions:
  - "Combined Task 1's table edit and Task 2's move into a single commit via `git commit --amend`
    (unpushed, created within this same plan execution) rather than two separate task commits —
    the plan's action text and acceptance criteria explicitly require the table edit and the move
    to land in one commit, per CLAUDE.md's own close-procedure step 5 (never split a move from
    the repoint of its own citations across two commits, even when the repoint set is empty)."
  - "doc-links.test.sh's clean-checkout pass is recorded as a vacuous pass for the repoint
    property (D-101-13) — zero live citations of the old `.planning/seeds/SEED-002...` path exist
    in the suite's scan set, so this run cannot fail for the reason success criterion 4 imagines.
    It is NOT vacuous as to which tree it ran against: the `UNCOMMITTED:` ordering gate (unused
    here since the guard paths were already clean) is what distinguishes a green over the actual
    committed change from a green over a tree that predates it."

requirements-completed: [DOC-17]

coverage:
  - id: D1
    description: "CLAUDE.md's classification table gives a dormant seed and a resolved seed
      distinct one-word-verdict rows (`stays live` / `archive`) instead of one row"
    requirement: "DOC-17"
    verification:
      - kind: other
        ref: "grep -c '^| \\`.planning/seeds/\\`' CLAUDE.md == 2; grep verdict-cell checks for
          'stays live' and 'archive' == 1 each; grep -c for a destination-directory row == 0"
        status: pass
      - kind: other
        ref: "scripts/__tests__/archive-policy.test.sh (clean-checkout worktree at 6114aefe)"
        status: pass
    human_judgment: false
  - id: D2
    description: "SEED-002 archived to .planning/milestones/seeds/; SEED-001 untouched under
      .planning/seeds/; both guard suites proven green over the exact committed change in a
      throwaway worktree, not the working tree"
    requirement: "DOC-17"
    verification:
      - kind: other
        ref: "git ls-files -- .planning/seeds/ (SEED-001 only); git ls-files --
          .planning/milestones/seeds/SEED-002-global-matches-view-rework.md"
        status: pass
      - kind: other
        ref: "scripts/__tests__/doc-links.test.sh and scripts/__tests__/archive-policy.test.sh,
          both run inside `git worktree add --detach <tmp>/check HEAD` at commit 6114aefe"
        status: pass
    human_judgment: false

# Metrics
duration: ~10min
completed: 2026-09-22
status: complete
---

# Phase 101 Plan 02: Seeds Archive Split & SEED-002 Archival Summary

**Split CLAUDE.md's single seeds classification row into a dormant/`stays live` row and a
resolved/`archive` row, then moved the delivered SEED-002 into `.planning/milestones/seeds/` and
proved both deploy-gating guard suites green over the exact committed change in a throwaway
clean-checkout worktree.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-09-22T00:22:20Z (approx, following 101-01's completion)
- **Completed:** 2026-09-22T00:27:42Z
- **Tasks:** 2
- **Files modified:** 2 (`CLAUDE.md` edited; one file renamed via `git mv`)

## Accomplishments

- CLAUDE.md's classification table now carries two `.planning/seeds/` rows: `(dormant)` →
  `stays live` (unchanged reasoning — a dormant seed is unstarted work) and `(resolved)` →
  `archive` (destination `.planning/milestones/seeds/`, unversioned like the quick-task bucket,
  provenance pointing at the seed's own `resolved:` frontmatter). No column added, renamed, or
  reordered; no row added for the destination directory (D-101-12).
- SEED-002 (`global-matches-view-rework`, delivered v5.0 Phase 94) moved from `.planning/seeds/`
  to `.planning/milestones/seeds/` via `git mv`. SEED-001 remains the sole file under
  `.planning/seeds/`, untouched.
- Both `archive-policy.test.sh` (11 passed, 0 failed) and `doc-links.test.sh` (6 passed, 0 failed)
  were run inside a throwaway `git worktree add --detach` created from HEAD **after** the single
  commit carrying both changes, then removed — never the working tree.

## Task Commits

Both tasks were combined into one commit, per the plan's explicit instruction (see Decisions
Made below):

1. **Task 1 + Task 2: split classification row + archive SEED-002** — `6114aefe` (docs)

**Plan metadata:** (this SUMMARY's own commit, immediately following)

_Note: this plan deliberately deviates from one-commit-per-task; see Decisions Made._

## Files Created/Modified

- `CLAUDE.md` - Two `.planning/seeds/` rows replace the single prior row in the archive-policy
  classification table
- `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md` - SEED-002 moved here from
  `.planning/seeds/` (same content, `git mv`, no edits)

## Decisions Made

- **Single combined commit, not one-per-task.** The plan's Task 2 action text says explicitly:
  "Commit the table edit from Task 1 and this move together, as CLAUDE.md's close procedure
  requires: never split a move from the repoint of its own citations across two commits, even
  when the repoint set is empty," and Task 2's acceptance criteria require "The table edit and
  the move appear in one commit." Task 1 had already been committed standalone (`cf0fd7d7`)
  before Task 2's requirement was read in full during execution. Since that commit was local and
  unpushed (origin/main was three commits behind, at `221773ee`), it was safely combined into one
  commit via `git commit --amend` rather than left as two commits — satisfying the plan's literal
  acceptance criterion without rewriting any pushed history. Recorded here as an execution note,
  not a plan deviation: the plan's own instruction is what required the combination.
- **doc-links.test.sh's clean-checkout pass is a vacuous pass for the repoint property**, per
  D-101-13. See "Vacuity Reporting" below.

## Deviations from Plan

None - plan executed exactly as written. (The single-commit handling above was executing the
plan's own explicit instruction, not a deviation from it — see Decisions Made.)

## Vacuity Reporting (D-101-13)

`doc-links.test.sh`'s clean-checkout pass is reported as a **vacuous pass for the repoint
property**: measurement confirmed zero live citations of the old `.planning/seeds/SEED-002...`
path exist inside the suite's scan set (`CLAUDE.md`, `README.md`, `.planning/ROADMAP.md`,
`.planning/STATE.md`, `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`,
`.planning/quick/*.md`). A bare mention of `SEED-002-global-matches-view-rework` exists in
`.planning/STATE.md` (a table cell, not a backtick-quoted `.planning/`-prefixed path), which the
suite's `PATH_PREFIX_RE` extraction does not treat as a path citation at all — so this run cannot
fail for the reason success criterion 4 imagines. This is a distinct claim from "the suite proved
nothing": the ordering gate in the plan's verify block (`UNCOMMITTED:` check on
`git status --porcelain -- CLAUDE.md .planning/seeds .planning/milestones/seeds`) is what
guarantees the worktree materialized the tree **with** this plan's change rather than one
predating it — that property held (both guard paths were already clean relative to HEAD before
either worktree run), so the green results are evidence about the correct tree, even though the
repoint-specific assertion itself had nothing to catch.

## Guard Suite Evidence (verbatim, run in `git worktree add --detach <tmp>/check HEAD`)

**Commit HEAD pointed at when both worktrees were created:** `6114aefe800c5a8c6d2f2103b80f784ac91ad83c`
(the single commit carrying the table edit and the SEED-002 move).

**Worktree path used:** `/var/folders/ft/xgpw5lcx72v6fgwdlwtrrht80000gn/T/tmp.a0WETm2DKK/check`
(removed afterward via `git worktree remove --force`).

### `doc-links.test.sh` (exit 0)

```
=== doc-links.test.sh ===

[scan set]
  PASS: scan set is non-empty (13 files)
  PASS: excluded historical record still present: .planning/PROJECT.md
  PASS: excluded historical record still present: .planning/MILESTONES.md
  PASS: excluded historical record still present: .planning/RETROSPECTIVE.md

[non-vacuity]
  PASS: extracted 92 concrete paths (floor 40)

[path existence]
  NOTE: 1 todo citation(s) resolved via completed/ instead of pending/:
        2026-09-14-tradingcard-tournament-filter-auth-divergence.md
        Not a failure — todos move between those two directories by design.
  PASS: all 82 checkable cited paths resolve
        (skipped 5 gitignored, 5 allow-listed)

Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
=== DOC-LINKS PASSED ===
```

### `archive-policy.test.sh` (exit 0)

```
=== archive-policy.test.sh ===

[DOC-14: policy section shape]
  PASS: '## Planning Directory Archive Policy' heading present in CLAUDE.md
  PASS: classification table header present
  PASS: numbered close procedure present (step 1)

[DOC-14: closed enumeration]
  PASS: every tracked top-level .planning/ entry has a classification row

[DOC-15: quick-task archival]
  PASS: no quick task with a written SUMMARY remains under .planning/quick/
  PASS: known archived quick task present: 260809-0rz-PLAN.md
  PASS: known archived quick task present: 260809-0rz-SUMMARY.md
  PASS: known archived quick task present: 260823-d7k-SUMMARY.md
  PASS: known archived quick task present: 260906-eey-PLAN.md
  PASS: known archived quick task present: 260906-eey-SUMMARY.md

[DOC-15: no stale research duplicate]
  PASS: no file under .planning/research/ duplicates a .planning/milestones/v*-RESEARCH-*.md file

Results: 11 passed, 0 failed
  self-count OK: archive-policy.test.sh — 11 == README
=== ARCHIVE-POLICY PASSED ===
```

Neither command printed an `UNCOMMITTED:` line — both guard paths (`CLAUDE.md`,
`.planning/seeds`, `.planning/milestones/seeds`) were already clean relative to HEAD before
either worktree was created, which is what makes these runs evidence about the committed change
rather than assertions about the working tree.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both plan-level ROADMAP success criteria for this plan (criterion 3, seed archival + table
  split; criterion 4, vacuous doc-links pass) are satisfied.
- `.planning/todos/pending/` still holds two todos, unaffected by this plan (the gsd-core monitor
  todo and the CLAUDE.md gsd-core-staleness todo, the latter addressed by sibling plan 101-03).
- No blockers for the remaining Phase 101 plans (101-03, 101-04).

---
*Phase: 101-validation-backfill-planning-hygiene*
*Completed: 2026-09-22*

## Self-Check: PASSED

- `.planning/milestones/seeds/SEED-002-global-matches-view-rework.md` — FOUND
- `.planning/seeds/SEED-002-global-matches-view-rework.md` — CONFIRMED ABSENT from old location
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md` — FOUND, intact
- Commit `6114aefe` (table edit + move) — FOUND in `git log --oneline --all`
- Commit `f131ecc8` (SUMMARY.md) — FOUND in `git log --oneline --all`
- CLAUDE.md re-verified post-commit: exactly 2 `.planning/seeds/` rows, 1 `stays live`, 1
  `archive`, 0 destination-directory rows
