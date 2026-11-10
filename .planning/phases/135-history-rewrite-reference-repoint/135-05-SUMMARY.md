---
phase: 135-history-rewrite-reference-repoint
plan: 05
subsystem: privacy
tags: [seed-archive, sec-05, priv-03, doc-33, closing-measurement, counts-only]
status: complete

requires:
  - phase: 135-04
    provides: every SHA citation repointed through the commit-map, repoint verify at stale_old=0
provides:
  - SEED-001 resolved (status resolved, resolved block, milestone v6.2, by Phase 135 SEC-05) and archived under .planning/milestones/seeds/
  - the pending scrub todo cites the archived seed path (stays pending, resolves in Phase 136)
  - ".planning/seeds/ allow-listed in doc-links.test.sh (the emptied directory read dead in a clean checkout)"
  - SEED-001 archive and Final sections in 135-MEASUREMENT.md
  - closing all-scope ten-run at 0 in 30 of 30 rows and a green clean-checkout doc-links run
affects: [136]

actuals:
  tokens: 40000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Archive move and citation repoint in one commit, with the deletion carried by --files-removed and confirmed by git show --name-status"

key-files:
  created:
    - .planning/phases/135-history-rewrite-reference-repoint/135-05-SUMMARY.md
    - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
  modified:
    - .planning/todos/pending/2026-11-03-scrub-minors-names-from-head-and-history.md
    - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md
    - scripts/__tests__/doc-links.test.sh

key-decisions:
  - "A clean-checkout doc-links run is the evidence for close-procedure step 4; the rehearsal worktree kept the emptied seeds directory, so only the final clean run exposed the dead .planning/seeds/ citation"
  - "Fixed with an ALLOW_ABSENT entry and its written reason (rule 2(b), close-procedure step 1), not by editing CLAUDE.md's two seeds rows"

requirements-completed: [SEC-05, DOC-33, PRIV-03]

plan_head_before: 13c64dc7ebfe047d67d30af42a6a58fc0b488bc4
plan_head_after: ee9f111f9c02f5ef70f6ba6451f697329236b4dd
commits: 3
---

# Phase 135 Plan 05: Resolve and archive SEED-001, final gates and closing measurement Summary

SEED-001 is resolved and archived in one commit with its todo citation repointed, all 13 test suites equal the Phase 134
baseline, and the closing all-scope ten-run reads 0 in 30 of 30 rows with doc-links green in a clean checkout.

## What was done

- **Task 1 (earlier session, no commit by design):** prepared `local/135/SEED-001-resolved.md` and rehearsed the archive in a
  throwaway worktree (`SEED-DRYRUN: doc-links=ok archive-policy=ok seeds-rows=2 where=empty`).
- **Task 2 (D-11 checkpoint 3, checkpoint:decision, blocking-human):** the operator answered, verbatim: `approve`.
- **Task 3, archive commit `77d7266d`:** `git mv` of the seed into `.planning/milestones/seeds/`, the resolved record installed
  over it, line 14 of the pending todo repointed, all in one commit through `gsd-tools query commit` with `--files-removed`
  for the old path. `git show --no-renames --name-status HEAD` lists exactly A (new path), D (old path), M (todo): the
  deletion landed. Value gate clean before and after. Close-procedure step 7: CLAUDE.md keeps two `.planning/seeds/` rows
  (`stays live`, `archive`); `git ls-files -- .planning/milestones/seeds/` lists SEED-001 and SEED-002. `T3-ARCHIVE-OK`.
- **Task 3, record commit `1fba56f9`:** `## SEED-001 archive` and `## Final` appended to `135-MEASUREMENT.md` (counts, paths,
  labels only). Final gates: 13 SUITE lines identical to `local/134/gate-baseline.txt`; `REPOINT-VERIFY: ok files=2298
  new_tokens_resolved=1451 stale_old=0`; `REPOINT-RESIDUAL: occurrences=0 files=0`; kept D-01 labels SQL_INSTANCE, WIF_POOL
  and WIF_PROVIDER nonzero at HEAD; no remote; refs exactly `refs/heads/main` plus 43 tags; `git ls-files -- local` empty.
  `T3-FINAL-OK`.
- **Task 3, fix commit `ee9f111f`:** see Deviations.
- **Closing measurement (last step):** all-scope ten-run at HEAD `ee9f111f`, `META scope all`, 184 expressions, 10 values, 1 head,
  43 tags: 30 of 30 SCOPE rows read 0. `bash scripts/__tests__/doc-links.test.sh` in a throwaway clean worktree of that HEAD
  (worktree under the session scratchpad, removed afterwards): `Results: 6 passed, 0 failed`. `CLOSING-OK`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dead `.planning/seeds/` citation in a clean checkout**
- **Found during:** the closing clean-checkout doc-links run (first attempt, at `1fba56f9`: 5 passed, 1 failed, `dead path: .planning/seeds/`)
- **Issue:** archiving SEED-001 left `.planning/seeds/` empty. Git cannot track an empty directory, so the CLAUDE.md citation of that
  directory resolved only on disk. The Task 1 rehearsal missed it because a `git mv` inside a worktree leaves the empty directory behind
  (the CLAUDE.md "local vs clean-checkout" caveat). This suite gates `test-scripts`, which gates both deploys.
- **Fix:** added `.planning/seeds/` to `ALLOW_ABSENT` in `scripts/__tests__/doc-links.test.sh` with the written reason in the comment block
  (close-procedure step 1). The suite itself is the regression test: red before in the clean checkout, green after.
- **Files modified:** `scripts/__tests__/doc-links.test.sh`
- **Commit:** `ee9f111f`

**2. [Note] Commit ledger and attribution**
- The archive and record commits went through `gsd-tools query commit`, which writes no ledger file and takes no attribution trailer, so the
  `gsd-plan-head-before` ledger was never created. `plan_head_before` is the parent of the first plan commit (`13c64dc7`) and `commits: 3`
  is measured with `git rev-list --count` from it. Only the fix commit carries the Co-Authored-By trailer.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None. The plan takes no untrusted external input; the only realistic failure modes were a value leaking into the archived seed or the
record (checked: `--where` prints nothing, value gate clean on every commit) and a move that drops its deletion (checked in `git show`).

## Requirements

SEC-05 (history rewrite leaves no project identity value in any ref or commit message, seed resolved and archived), PRIV-03 (no name or
team form in any blob or commit message) and DOC-33 are marked complete: the closing all-scope measurement read 0 in 30 of 30 rows. The
phase-level verification still runs in the phase close.

## Self-Check: PASSED

- `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` tracked; `.planning/seeds/` has no tracked file.
- Commits `77d7266d`, `1fba56f9`, `ee9f111f` are ancestors of HEAD.
