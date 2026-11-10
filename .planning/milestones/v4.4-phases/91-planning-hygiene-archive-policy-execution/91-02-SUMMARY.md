---
phase: 91-planning-hygiene-archive-policy-execution
plan: 02
subsystem: docs
tags: [gsd, planning-hygiene, doc-links, ci-gate, archive]

requires:
  - phase: 91-planning-hygiene-archive-policy-execution
    provides: "CLAUDE.md archive policy section, two proven-load-bearing ALLOW_ABSENT entries (.planning/quick/, .planning/research/), and the tracked .planning/milestones/quick/ archive destination (plan 91-01)"
provides:
  - "The five completed quick-task files archived under .planning/milestones/quick/, with .planning/quick/ empty and removed from disk"
  - ".planning/research/ deleted after byte-identity verification against its v4.0-RESEARCH-*.md counterparts — no content lost"
  - ".planning/ui-reviews/ deleted (21 files, 1.0 MB, zero tracked bytes) after an explicit human approval checkpoint"
  - "STATE.md's three Quick Tasks Directory links repointed to the archive, header and data otherwise unchanged"
  - "doc-links.test.sh proven green (6 passed, 0 failed) against the actual post-move, clean-checkout state"
affects: []

actuals:
  tokens: 39000
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Directory-pathspec commits can silently split: gsd_run query commit --files <dir>/ followed by --files <listed files> scoped the actual git commit to only the explicitly-named new paths, leaving git rm/git mv-staged deletions of the old paths sitting in the index uncommitted. Fixed here with git commit --amend --no-edit immediately after, which picks up the full index rather than being pathspec-limited. Prefer listing every individual file (not a trailing-slash directory) in --files for delete-heavy multi-step commits, and always verify with git show --stat HEAD before declaring a same-commit requirement met."

key-files:
  created: []
  modified:
    - .planning/STATE.md
    - .planning/milestones/quick/260809-0rz-PLAN.md
    - .planning/milestones/quick/260809-0rz-SUMMARY.md
    - .planning/milestones/quick/260823-d7k-SUMMARY.md
    - .planning/milestones/quick/260906-eey-PLAN.md
    - .planning/milestones/quick/260906-eey-SUMMARY.md

key-decisions:
  - "Human approved Task 1's checkpoint verbatim as 'approve' — no salvage location requested. .planning/ui-reviews/ was deleted outright."
  - "Split-commit defect discovered mid-task-3 was fixed by amending the just-created commit (not a second commit), preserving DOC-16's one-commit requirement rather than adding a follow-up fix commit."

requirements-completed: [DOC-15, DOC-16]

coverage:
  - id: D1
    description: "Five completed quick-task files archived from .planning/quick/ to .planning/milestones/quick/ via git mv; .planning/quick/ removed from disk (D-08, D-09, F-6)"
    requirement: DOC-15
    verification:
      - kind: other
        ref: "git ls-files .planning/quick | wc -l == 0; git ls-files .planning/milestones/quick | wc -l == 6"
        status: pass
    human_judgment: false
  - id: D2
    description: ".planning/research/ deleted after diff -q byte-identity confirmation against .planning/milestones/v4.0-RESEARCH-*.md counterparts (all 5 files identical)"
    requirement: DOC-15
    verification:
      - kind: other
        ref: "diff -q x5 exit 0 before deletion; test -e .planning/research == false after"
        status: pass
    human_judgment: false
  - id: D3
    description: ".planning/ui-reviews/ deleted (4 directories, 21 files, 1.0 MB, zero tracked) after explicit human checkpoint approval"
    requirement: DOC-15
    verification:
      - kind: other
        ref: "find .planning/ui-reviews -type f 2>/dev/null | wc -l == 0"
        status: pass
    human_judgment: true
    rationale: "Irreversible deletion of untracked files with no commit trace — approval is a human decision by design (D-12/D-13), already collected via the checkpoint in this session."
  - id: D4
    description: "STATE.md's three Quick Tasks Directory links repointed to ./milestones/quick/*, header row and data rows otherwise byte-identical (D-10)"
    requirement: DOC-16
    verification:
      - kind: other
        ref: "grep -c header row == 1; all 3 relative link targets resolve to existing files"
        status: pass
    human_judgment: false
  - id: D5
    description: "doc-links.test.sh green in the same commit that moved/deleted the files (DOC-16), against a tree where .planning/quick/ and .planning/research/ are genuinely absent"
    requirement: DOC-16
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh -> Results: 6 passed, 0 failed, extracted 87 paths (floor 40)"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-09-06
status: complete
---

# Phase 91 Plan 02: Archive Execution — Quick Tasks, Research Deletion, ui-reviews Deletion, STATE.md Repoint Summary

**Archived 5 completed quick-task files to `.planning/milestones/quick/`, deleted the stale `.planning/research/` copy and the 21-file `.planning/ui-reviews/` directory (human-approved), and repointed STATE.md's three Quick Tasks links — all landing in one commit with `doc-links.test.sh` green (6 passed, 0 failed) against the real clean-checkout state.**

## Performance

- **Duration:** ~25 min (including a checkpoint round-trip to the orchestrator for human approval)
- **Started:** 2026-09-06T18:58:00Z (approx, resuming after plan 91-01's commit `9209660`)
- **Completed:** 2026-09-06T19:12:45-04:00
- **Tasks:** 3 (1 checkpoint:decision, 2 auto)
- **Files modified:** 11 (5 renamed, 5 deleted, 1 modified) plus 21 files/4 directories deleted outside git (ui-reviews)

## Accomplishments

- Archived all five completed quick-task files (`260809-0rz-PLAN.md`, `260809-0rz-SUMMARY.md`, `260823-d7k-SUMMARY.md`, `260906-eey-PLAN.md`, `260906-eey-SUMMARY.md`) from `.planning/quick/` to `.planning/milestones/quick/` via `git mv`, then removed the emptied source directory from disk (F-6) so the local gate run reproduces the real clean-checkout state instead of passing vacuously.
- Verified byte-identity of all five `.planning/research/*.md` files against their `.planning/milestones/v4.0-RESEARCH-*.md` counterparts with `diff -q` (all five identical, exit 0) before deleting the directory with `git rm`.
- Deleted `.planning/ui-reviews/` (4 directories, 21 files, 1.0 MB, zero tracked bytes) after the operator answered the blocking `checkpoint:decision` with "approve" — see Checkpoint Answer below.
- Repointed the three `Directory` cells in STATE.md's `### Quick Tasks Completed` table from `./quick/*-SUMMARY.md` to `./milestones/quick/*-SUMMARY.md`, leaving the header row, descriptions, dates and commit hashes byte-identical.
- Confirmed `bash scripts/__tests__/doc-links.test.sh` reports "Results: 6 passed, 0 failed" with 87 extracted paths (floor 40) against the final, post-move tree — landed in the same commit that moved/deleted everything (DOC-16).

## Checkpoint Answer (Task 1, D-12/D-13)

**Question:** Approve the irreversible deletion of `.planning/ui-reviews/` (gitignored, zero tracked bytes, no commit will ever record the deletion)?

**Measured pre-state presented at the checkpoint (re-verified 2026-09-06 before deleting):**
- 4 directories: `32-20260427-221734`, `51-20260623-155528`, `51-20260623-155607`, `62-20260705-170259`
- 21 files, 1.0 MB total
- From Phases 32, 51 and 62 — newest is 2026-07-05
- `git ls-files .planning/ui-reviews` returned zero — not one byte tracked

**Operator's answer, verbatim:** "approve" — no salvage location named. Deletion proceeded outright, per the orchestrator's relay of the human decision collected via an interactive prompt after the checkpoint was presented in full.

## Task Commits

1. **Task 1 (checkpoint:decision):** no commit — decision only, answered "approve".
2. **Task 2 (delete `.planning/ui-reviews/`):** no commit — every path under it is gitignored and untracked; the deletion produces zero commit content, per D-13. Verified with `find .planning/ui-reviews -type f 2>/dev/null | wc -l` → `0`.
3. **Task 3 (archive quick tasks, delete research, repoint STATE.md):** `9c183b8` — `docs(91): archive quick tasks, drop stale research copy, repoint STATE.md links`

**Plan metadata:** (this SUMMARY's own commit, made immediately after this document)

## Files Created/Modified

- `.planning/milestones/quick/260809-0rz-PLAN.md` — renamed from `.planning/quick/`, content unchanged
- `.planning/milestones/quick/260809-0rz-SUMMARY.md` — renamed from `.planning/quick/`, content unchanged
- `.planning/milestones/quick/260823-d7k-SUMMARY.md` — renamed from `.planning/quick/`, content unchanged
- `.planning/milestones/quick/260906-eey-PLAN.md` — renamed from `.planning/quick/`, content unchanged
- `.planning/milestones/quick/260906-eey-SUMMARY.md` — renamed from `.planning/quick/`, content unchanged
- `.planning/STATE.md` — three `Directory` cell link targets repointed (`./quick/` → `./milestones/quick/`); header and all other cell content unchanged
- `.planning/research/{ARCHITECTURE,FEATURES,PITFALLS,STACK,SUMMARY}.md` — deleted (byte-identical to `.planning/milestones/v4.0-RESEARCH-*.md`, verified with `diff -q` before deletion)
- `.planning/ui-reviews/` — deleted entirely (4 directories, 21 files, 1.0 MB; gitignored, produces no diff)
- `.planning/quick/` — removed from disk once empty (untracked directory removal, no diff)

## Decisions Made

- Human approved the `.planning/ui-reviews/` deletion with "approve" and no salvage location — proceeded to delete outright rather than copying files anywhere first.
- Kept the entire archive/delete/repoint sequence in one commit as DOC-16 mandates, fixing a mid-execution commit-splitting defect by amending rather than adding a second commit (see Deviations below).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `gsd_run query commit --files` scoped the commit to only the explicitly-listed new paths, leaving staged deletions of the old paths uncommitted**
- **Found during:** Task 3, immediately after running the commit and verifying with `git show --stat HEAD`
- **Issue:** The `git mv` (five renames) and `git rm -r`/`git rm` (five research deletions) had already staged their changes in the index before the commit call. Passing `--files` with a mix of explicit new-location paths and trailing-slash directory paths (`.planning/quick/`, `.planning/research/`) for the old, now-deleted locations resulted in a commit containing only 6 files (the 5 new files at `.planning/milestones/quick/` plus `STATE.md`) — the 5 renames-as-deletions and 5 research deletions were left staged in the index but excluded from `HEAD`. This would have split the required single commit into two, violating DOC-16.
- **Fix:** Ran `git commit --amend --no-edit`, which committed the full current index state (including the still-staged deletions) rather than being limited to the original pathspec. Verified the resulting commit `9c183b8` contains all eleven path changes (5 renames, 5 deletions, 1 modification) via `git show --stat HEAD`.
- **Files affected:** all eleven paths listed in the plan's `files_modified` frontmatter — no additional files touched.
- **Verification:** `git show --stat HEAD` after the amend showed 5 renames (`{ => milestones}/quick/...`), 5 `delete mode` lines for `.planning/research/*.md`, and the `STATE.md` diff, all in the single commit `9c183b8`. `git status --porcelain` was then clean except for the pre-existing untracked `.gsd/` and `.planning/milestone.lock`.
- **Committed in:** `9c183b8` (amended)

---

**Total deviations:** 1 auto-fixed (1 bug — commit-splitting defect caught and corrected before declaring the task done)
**Impact on plan:** No scope creep; the fix restored exact compliance with DOC-16's one-commit requirement. No file content was altered by the fix — only which commit captured the already-staged changes.

## Issues Encountered

None beyond the deviation above, which was caught and corrected within Task 3 before verification.

## Verification Results

**doc-links.test.sh, run 1 (after Task 2 — `.planning/ui-reviews/` deleted, before Task 3's archive/delete):**
```
[scan set]     18 files
[non-vacuity]  extracted 89 concrete paths (floor 40)
[path existence] all 81 checkable cited paths resolve (skipped 4 gitignored, 4 allow-listed)
Results: 6 passed, 0 failed
```

**doc-links.test.sh, final run (after Task 3's commit `9c183b8` — the real post-move state):**
```
[scan set]     13 files (dropped from 18: the 5 quick/*.md files that left SCAN_FILES coverage
               when archived — an accepted residual per D-04/context §"Second-order effect")
[non-vacuity]  extracted 87 concrete paths (floor 40)
[path existence] all 79 checkable cited paths resolve (skipped 4 gitignored, 4 allow-listed)
Results: 6 passed, 0 failed
  self-count OK: doc-links.test.sh — 6 == README
```

**`diff -q` byte-identity check (all 5 pairs, run immediately before `git rm`):** all five comparisons produced no output and the compound command's final exit code was 0 — `.planning/research/{ARCHITECTURE,FEATURES,PITFALLS,STACK,SUMMARY}.md` were byte-identical to `.planning/milestones/v4.0-RESEARCH-{ARCHITECTURE,FEATURES,PITFALLS,STACK,SUMMARY}.md`.

**Other checks, all passing on the final tree:**
- `git ls-files .planning/quick | wc -l` → `0`; `git ls-files .planning/milestones/quick | wc -l` → `6`
- `test -e .planning/quick` → false (ABSENT); `test -e .planning/research` → false (ABSENT)
- `find .planning/ui-reviews -type f 2>/dev/null | wc -l` → `0`
- STATE.md's three `./milestones/quick/*-SUMMARY.md` link targets all resolve to existing files (checked directly, since `doc-links.test.sh`'s `PATH_PREFIX_RE` does not match the `./` relative form — F-5)
- `grep -c '| # | Description | Date | Commit | Directory |' .planning/STATE.md` → `1` (header unaltered)
- `git status --porcelain .planning/seeds .planning/sketches` → empty; `git ls-files .planning/seeds | wc -l` → `2`; `git ls-files .planning/sketches | wc -l` → `22` (both untouched, as prohibited)
- `git show --stat HEAD` (after amend) → 5 renames, 5 deletions, 1 modification, all in commit `9c183b8`
- `git status --porcelain` (final) → only pre-existing untracked `.gsd/` and `.planning/milestone.lock`, both outside this plan's scope

## Known Stubs

None.

## Threat Flags

None — no new surface introduced. This plan moved/deleted markdown files and edited table cells; no network call, no user input, no new dependency.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

DOC-15 and DOC-16 are both satisfied. `.planning/research/` and `.planning/ui-reviews/` no longer exist; `.planning/quick/` is empty and removed; `.planning/seeds/` and `.planning/sketches/` are untouched, exactly as ROADMAP SC2 and the phase's prohibitions require.

**Phase-close follow-ups (not performed by this plan — noted per the plan's `<output>` block):**
- `.planning/todos/pending/2026-08-31-archive-all-finished-artifacts-under-milestones.md` carries `resolves_phase: 91` and is still in `pending/` as of this SUMMARY. Per CLAUDE.md, a phase that goes through `/gsd-verify-work` does not close its own todos automatically — whoever closes Phase 91 must move this file to `.planning/todos/completed/` and re-run `bash scripts/__tests__/doc-links.test.sh` afterward, since the todo is itself inside `SCAN_FILES`.
- After phase close, verify the ROADMAP checkbox actually flipped: `grep -n "Phase 91" .planning/ROADMAP.md` should show `[x]`, not `[ ]` — `/gsd-verify-work` prints "Phase N marked complete" whether or not the write happened.

---
*Phase: 91-planning-hygiene-archive-policy-execution*
*Completed: 2026-09-06*

## Self-Check: PASSED

- FOUND: .planning/phases/91-planning-hygiene-archive-policy-execution/91-02-SUMMARY.md
- FOUND: commit 9c183b8 in git log
- FOUND: commit c288777 in git log
- FOUND: .planning/milestones/quick/260906-eey-SUMMARY.md
- FOUND: .planning/research absent (expected)
