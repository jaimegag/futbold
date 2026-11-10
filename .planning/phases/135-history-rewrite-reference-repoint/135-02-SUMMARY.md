---
phase: 135-history-rewrite-reference-repoint
plan: 02
subsystem: privacy
tags: [git-filter-repo, history-rewrite, mirror-backup, counts-only-measurement]
status: complete

requires:
  - phase: 135-01
    provides: untracked rewrite inputs under local/, the HEAD tree prediction, the Setup and Before record
provides:
  - a mirror backup at /Users/jaime/futbold-pre-135.git with a proven restore (kept until Phase 136)
  - the single in-place filter-repo rewrite of main and the 43 tags, with .git/filter-repo/commit-map
  - a committed record (Backup and rewrite, HEAD tree comparison) showing only history changed
affects: [135-03, 135-04, 135-05, 136]

actuals:
  tokens: 6000
  tasks: 3
  commits: 1

tech-stack:
  added: [git-filter-repo 2.47.0 (Homebrew)]
  patterns:
    - "Tree equality against a pre-computed prediction, taken straight after the rewrite, proves the product did not change"

key-files:
  created:
    - .planning/phases/135-history-rewrite-reference-repoint/135-02-SUMMARY.md
  modified:
    - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md

key-decisions:
  - "D-11 checkpoint 1 answered by the operator: go (recorded verbatim)"
  - "Homebrew bottle reports the same version string as the PyPI script: a40bce548d2c"
  - "3 of 91 GSD ledgers name commits outside main and the tags; they stay unmapped, as the plan allows"

requirements-completed: []

plan_head_before: a720573cc93ed4dfd35c01a9a5a53b38b2ef640e
plan_head_after: 0d452a6f30ac2c2aad56471e391317214c1db88c
commits: 1
---

# Phase 135 Plan 02: Backup and history rewrite Summary

One in-place `git filter-repo` run rewrote all 3708 reachable commits and the 43 tags from a proven mirror
backup; the rewritten HEAD tree equals the Plan 01 prediction line for line.

## What was done

- **Task 1 (tracer, earlier agent):** mirror backup `/Users/jaime/futbold-pre-135.git` (mode 700, outside the
  repo and the scratchpads). `RESTORE-PROOF: ok refs=67 heads=22 tags=43 commits=3710`. 21 branches deleted
  (19 merged, 2 unmerged `worktree-agent-*` branches that now exist only in the backup). Pre-run HEAD
  `a720573c`. T1-BACKUP-OK, T1-STATE-OK.
- **Task 2 (checkpoint:decision, blocking-human):** operator response, verbatim: `go`.
- **Task 3:** Homebrew `git-filter-repo` 2.47.0 installed (tap homebrew/core, bottle present).
  `git filter-repo --version` prints `a40bce548d2c`. The installed source was re-read and holds all five
  anchors (`not self._file_info_callback`, `def is_binary(self, contents):`, `contents[0:8192]`,
  `def apply_replace_text(self, contents):`, `def get_replace_text`), so binary blobs are skipped on a NUL
  byte in the first 8192 bytes (`ANCHORS: ok`). The Task 1 state still held (clean tree, HEAD equal to
  `pre-head.txt`, `.git/filter-repo` absent, only main), so no refresh was needed.

## The run

One run, exit 0, `Completely finished after 410.49 seconds`. Flags:
`--force --prune-empty never --prune-degenerate never --replace-text --replace-message --file-info-callback`,
with `FR_SUBST_MAP` set. The log was never printed.

| Measure | Value |
|---|---|
| commit-map rows | 3708 (equals pre-run reachable count) |
| identical rows (old = new) | 108 |
| pruned (all-zero) rows | 0 |
| ref-map rows | 45 |
| refs | `refs/heads/main` only, no remote |
| tags | 43, same names, 40 annotated |
| new HEAD | `a720573c` (commit-map image of the pre-run HEAD) |
| old HEAD object | gone; `git fsck` exits 0 |
| reflog entries | 0 |
| objects | 0 loose, 1 pack with 25545 objects |

filter-repo itself removed origin, expired the reflog, ran gc and ended with `reset --hard`.

## Tree comparison (SC4)

2310 entries; the rewritten HEAD tree equals `local/135/predicted-tree.txt` exactly. 78 paths changed
(expected 78), 0 outside `.planning/`. `.github/workflows/ci-cloudrun.yml`, `scripts/bootstrap-gcp.sh` and
`frontend/package-lock.json` keep their blob ids (D-01).

## Ledgers

91 `gsd-plan-head-before-*` ledgers: 88 named a mapped commit and now name the rewritten id; 3 named
commits outside main and the tags and stay unmapped (their pre-rewrite copies are in
`local/135/ledgers-before/`, as are all the others). `ORIG_HEAD` and `FETCH_HEAD` were left in place:
stale text pointers, not refs and not gc roots. `/gsd-undo` cannot roll back across the rewrite; the
mirror is the rollback until Phase 136. This plan's own ledger was created on the rewritten HEAD
(`a720573c`), so `commits: 1` is measured from the rewritten history.

## Left for Phase 136

Re-add origin from the recorded URL, force-push main and the 43 tags, delete remote branches and refs,
GitHub cached views, delete the backup, OPS-26 verification. Nothing was pushed in this plan.

## Deviations from Plan

None to the plan. Requirements PRIV-03 and SEC-05 were deliberately left Pending in REQUIREMENTS.md: the post-rewrite measurement (a later plan) and the publish (Phase 136) prove them, not this local rewrite. Task 1 produced no tracked change, so the single tracked commit
is the record commit `0d452a6f` (`docs(135-02): record backup and history rewrite`). Value gate clean
before and after it.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

T3-REWRITE-OK, T3-TREE-OK and T3-RECORD-OK all verified; `135-MEASUREMENT.md` holds both new sections and
neither the origin URL nor any value; commit `0d452a6f` is on main.
