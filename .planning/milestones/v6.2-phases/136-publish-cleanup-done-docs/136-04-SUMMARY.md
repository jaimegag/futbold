---
phase: 136-publish-cleanup-done-docs
plan: 04
subsystem: infra
tags: [history-rewrite, privacy, git, cleanup, measurement]
status: complete

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: plan 01's T3-REFS-OK, plan 02's T1-DEPLOY-OK and `roster ok`, plan 03's kept commit-map and filed purge request
provides:
  - the Phase 135 bare mirror backup deleted (OPS-24)
  - .git/filter-repo removed with the commit-map kept untracked at local/136-commit-map (D-07)
  - reflog expired, unreachable objects pruned, fsck clean (D-08)
  - "`--scope objects` in the untracked measurement engine: every object in the store read through the needles"
  - the Cleanup (OPS-24, OPS-26) and All-objects measurement (OPS-26) sections of 136-MEASUREMENT.md
affects: [136-05]

estimate:
  tokens: 35000
  tasks: 3
actuals:
  tokens: 1803
  tasks: 3
  commits: 1

plan_head_before: 5198f5ea2b30eff0f1b7ce813106e3860a576745
plan_head_after: 7f2d5aed336a0229b6c62f8610c942e04703bdfb

tech-stack:
  added: []
  patterns:
    - "Prove a history scrub over every object in the store (git cat-file --batch-all-objects), not only reachable blobs, with objects read = listed = store count and a kept-label run proving the needles fire"

key-files:
  created: []
  modified:
    - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md

key-decisions:
  - "Backup /Users/jaime/futbold-pre-135.git deleted at the operator's verbatim `go` (2026-11-13), after the exact-path and bare-repository guards; the 2 unmerged worktree-agent branches it alone held are gone for good"
  - "No clone deleted: 13 candidates under the searched roots, 0 holding a pre-rewrite commit id"
  - "OPS-26 covers git objects only; the operator's working data in local/ is out of scope and untouched (D-09)"

requirements-completed: [OPS-24, OPS-26]

duration: multi-session (Task 1 by the previous executor, an operator checkpoint, then Task 3)
completed: 2026-11-14
---

# Phase 136 Plan 04: Cleanup Summary

**The Phase 135 backup and `.git/filter-repo/` are gone, the reflog is expired and unreachable objects are pruned, and a counts-only measurement over all 26,771 objects in the local store reads 0 in all 42 cells, with the kept GCP labels still firing (435 blobs), so no operator-controlled copy holds the old objects.**

## What happened

- **Task 1 (tracer), by the previous executor: T1-ENGINE-OK and T1-CLONES-OK.** `local/134-measure.py` gained `--scope objects` (original kept at `local/136/run/134-measure.py.orig`; `--scope all` byte-identical before and after for both lists). Pre-cleanup store: 26,766 objects, 1 unreachable (a planning-file draft, not an old id); ten-label objects run all zeros; kept-label GCP obj_blobs 436. Clone search: `CLONES: candidates=13 holding_old=0`.
- **Task 2 (checkpoint, D-06, blocking-human).** Operator's answer, verbatim: `go` (2026-11-13). The approval covered exactly: `rm -rf /Users/jaime/futbold-pre-135.git`, `rm -rf .git/filter-repo` after the commit-map sha256 re-check, `git reflog expire --expire=now --all`, `git gc --prune=now`, `git worktree prune`, and no clone deletion.
- **Task 3: T3-CLEAN-OK, T3-OBJECTS-OK, T3-RECORD-OK.**
  - Guards before any deletion: `local/135/backup-path.txt` holds exactly `/Users/jaime/futbold-pre-135.git`, the directory was a bare repository (3,710 commits), and the commit-map sha256 matched. Then the backup was removed.
  - Commit-map sha256 matched again, `.git/filter-repo` removed, sha256 re-checked after (still matches).
  - Reflog expire, gc with prune and worktree prune all exited 0. Cleanup facts (first line of `local/136/cleanup-facts.txt`): `reflog_head=0 reflog_main=0` (34 each before). `git count-objects -v`: 0 loose, 26,771 in 1 pack, prune-packable 0, garbage 0. `git fsck --unreachable --no-reflogs`: 0 lines. `git fsck`: exit 0. Heads: only `main`. Worktrees 1. Stash 0.
  - All-objects run at `5198f5ea`: objects read = objects listed = store count = 26,771 (7,963 blobs, 3,743 commits, 40 tags, 15,025 trees). Ten-label run: scope objects, 184 expressions, 10 values, 42 of 42 SCOPE cells 0. Kept-label run: GCP obj_blobs 435 (one fewer than before: the pruned unreachable draft), obj_commits 3, obj_tags 1, obj_trees 0; NAME and TEAM 0 in every obj_ row. SELF-LEAK 0 in both.
  - Text pointers left by design: `FETCH_HEAD` and 3 GSD ledgers name pre-rewrite ids as text with no object; `ORIG_HEAD` names a rewritten commit.
  - Appended `## Cleanup (OPS-24, OPS-26)` and `## All-objects measurement (OPS-26)` to `136-MEASUREMENT.md`. Value gate `VALUE-GATE-134: clean` before and after (`--last-commit`); `--where` printed nothing; origin URL absent; nothing under `local/` tracked.
  - After the record commit the reflog holds 1 entry (that commit itself, new history); fsck and the unreachable check stay clean.

## Commits

| Commit | What |
|---|---|
| `7f2d5aed` | records the backup deletion, local cleanup and the all-objects measurement in 136-MEASUREMENT.md |

## Deviations from Plan

None in the commands run: only the two approved paths were removed, and only the approved git commands were run.

Facts that differ from the plan's planning-time figures, recorded as found: the reflog held 34 entries on HEAD and main before the expire (the plan said 19), and the store count after cleanup is 26,771 (the todo commit `5198f5ea` added 6 objects after Task 1, and gc removed the 1 unreachable blob).

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md (sections `## Cleanup (OPS-24, OPS-26)` and `## All-objects measurement (OPS-26)`)
- FOUND: 7f2d5aed is an ancestor of HEAD
- ABSENT (as required): /Users/jaime/futbold-pre-135.git, .git/filter-repo
