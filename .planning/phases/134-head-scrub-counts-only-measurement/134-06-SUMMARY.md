---
phase: 134-head-scrub-counts-only-measurement
plan: 06
subsystem: privacy-scrub
tags: [after-measurement, phase-gates, d-16-eligibility, d-19-todo, sc4, counts-only]
status: complete

requires:
  - phase: 134-05
    provides: planning docs and CLAUDE.md swapped, exclusions table regenerated (28 rows)
provides:
  - "D-16 eligibility measured: 42 fingerprinted archived reports, 42 stale before the scrub, 0 eligible"
  - "D-19 pending todo for the phase 97, 100, 112 and 124 reports"
  - "134-MEASUREMENT.md ## After: counts-only after-tables, invariants and final gate lines"
affects: [135]

actuals:
  tokens: 4000
  tasks: 2
  commits: 2
plan_head_before: 7144748f61c818c941931e68fc1499b18197ac43
plan_head_after: ac52347ec37054b6fb8f69eafa980d26589d8a54

key-files:
  created:
    - .planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md
  modified:
    - .planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md

key-decisions:
  - "TEAM_ABBR HEAD residue (1 lockfile integrity-hash coincidence plus 12 binary files) is reported as a carry-forward to Phase 135, not scrubbed; SC2's literal 'NAME and TEAM read 0' is met for NAME and for three of four TEAM labels"
  - "PRIV-01 left Pending (see Requirements); PRIV-02 marked Complete"

requirements-completed: [PRIV-02]
---

# Phase 134 Plan 06: Closing measurement and gates Summary

**NAME reads 0 HEAD files and 0 hits for all 18 labels; TEAM_FULL, TEAM_W12 and TEAM_SLUG read 0; every gate equals the pre-edit baseline line for line; and the scrub is ordinary local commits on an unchanged history. One documented residue stays for Phase 135: TEAM_ABBR at 1 HEAD file (an `integrity`-hash coincidence in the lockfile) and 12 binary files.**

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 | `880561d1` | docs(134-06): file todo for stale archived verification reports (D-19) |
| 2 | `ac52347e` | docs(134-06): record after measurement and phase gates |

Each passed `bash local/134-value-gate.sh` before and `--last-commit` after (clean, 186 needles, 13 values). `git ls-files -- local` is empty.

## Task 1: eligibility and the D-19 todo

- N = 42 fingerprinted archived VERIFICATION reports. S = 42 read `stale` under `verification.status` in a throwaway worktree at the baseline commit (removed afterwards). E = **0 eligible** for the D-16 carve-out, so nothing was re-fingerprinted and no digest was written.
- The `covered_digest:` lines of the phase 97, 100, 112 and 124 reports are byte-identical to the baseline commit.
- Todo: `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md` (`resolves_phase: null` with the D-19 reason; names the four reports by path; depends on Phase 135). It carries the line `Fingerprinted archived reports: 42; stale before the scrub: 42; eligible for the D-16 carve-out: 0.`

## Task 2: after-measurement (HEAD `880561d1`, scope all, `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)`)

Category x scope, baseline to after (precise run):

| Category | head_files | head_binary | blobs | blobs_binary | commits | messages | tag_messages |
|---|---|---|---|---|---|---|---|
| NAME | 44 to **0** | 0 to 0 | 76 to 76 | 0 to 0 | 53 to 55 | 4 to 4 | 0 to 0 |
| TEAM | 47 to **1** | 12 to 12 | 418 to 418 | 22 to 22 | 76 to 79 | 1 to 1 | 0 to 0 |
| GCP | 116 to 116 | 0 to 0 | 583 to 617 | 0 to 0 | 146 to 146 | 5 to 5 | 1 to 1 |

ref_names, paths and stash/notes read 0 before and after for all three categories.

- NAME P01..P18: 0 files, 0 hits each. TEAM_FULL 0, TEAM_W12 0, TEAM_SLUG 0. TEAM_ABBR 1 file / 1 hit (`frontend/package-lock.json`, inside an `integrity` value) plus 12 HEAD binary files.
- Broad run: HEAD NAME 0, TEAM 1 file + 12 binary, EXCL 28 MATCH / 0 EXCESS / 0 SHORT.
- History invariants: NAME and TEAM blobs, binary blobs, messages, tag messages, ref names, paths and stash/notes equal the baseline; GCP HEAD files, binary files, commits, messages and tag messages equal the baseline (22 of 22 compared cells equal, diff empty). All 13 GCP labels keep their baseline HEAD files, hits, commits, messages and tag messages.
- Deltas, explained: commits +2 (NAME) and +3 (TEAM) are the scrub commits removing matches (the commits that changed HEAD content are `7a157d1b`, `ba598722`, `2d458334`, `1d25c27f`, `065ce4ab`); GCP blobs +34 (583 to 617) and broad NAME blobs +8 (141 to 149) are new blob versions of swapped files that still carry an identity value or an excluded coincidence, as the plan anticipated.
- Full tables are in 134-MEASUREMENT.md `## After`.

### Gates against `local/134/gate-baseline.txt`

| Gate | Pre-edit | Final |
|---|---|---|
| lint / build | exit 0 / exit 0 | exit 0 / exit 0 |
| vitest (serial) | 53 files, 675 tests | `Test Files  53 passed (53)`, `Tests  675 passed (675)` |
| Surefire / Failsafe | 201 / 119, 0 failures, 0 errors, 0 skipped | identical `Tests run:` lines, `BUILD SUCCESS` |
| 13 script suites | all `failed=0`; 11, 23, 29, 41, 143, 13, 4, 56, 41, 6, 31, 45, 61 | SUITE lines identical (diff empty) |
| `--test-counts` (3 worklist files) | 3 / 49 / 17 tests | identical to `test-counts-baseline.tsv` |
| doc-links, clean worktree at the final HEAD | 6 passed | `Results: 6 passed, 0 failed` (archive-policy in the same worktree: 11 passed, 0 failed) |

Docker was answering before the backend verify; `db-migration.integration.test.sh` ran last (live daemon, no SKIPPED banner, 56 passed, 0 failed) and Docker still answered afterwards with no leftover db-migration test container or network.

### SC status

- **SC1** (no real name/team form in tracked HEAD files): met for names and for three of four team labels; TEAM_ABBR residue below.
- **SC2** (`--scope head --expect-zero NAME,TEAM` exits 0): `--expect-zero NAME` exits 0 (precise and broad); `NAME,TEAM` exits **1** solely on TEAM_ABBR (1 file + 12 binaries). Deviation stated plainly: the residue is the lockfile `integrity` coincidence (editing it would corrupt the lockfile) and 12 binary files, both documented in 134-04 and 134-05 and carried to Phase 135. The verifier's literal `--expect-zero NAME,TEAM` command will therefore read red on this one label until the verifier accepts the carry-forward or Phase 135 handles it.
- **SC3** (gates equal baseline): met, table above.
- **SC4** (history intact): all 3679 lines of `revs.txt` still reachable; the 66 non-main refs in `refs.txt` unchanged (origin/main included, so nothing pushed); old main is an ancestor of HEAD; NAME and TEAM commit-message counts equal the baseline (4 and 1).

### Requirements

- **PRIV-02: Complete** (the counts-only measurement is untracked, re-runnable, fail-loud, nonzero before and 0 for names after; `git ls-files -- local` empty, all checked `local/134*` files gitignored).
- **PRIV-01: left Pending.** Its text covers any tracked file at HEAD including abbreviations; the TEAM_ABBR residue (1 file + 12 binaries) is a documented coincidence but is not zero, and whether to accept it is the verifier's call (a literal reading reds SC2). No history rewrite is in its scope (that is PRIV-03/SEC-05, Phase 135).

## Deviations from Plan

**1. [Environment] Scratchpad path.** The plan's `SP` points at another session's scratchpad; this run used its own session scratchpad (outside the repo). No scratch file was created in the repo.

**2. [Reported, not fixed] SC2 literal zero not met for TEAM_ABBR.** See SC status; not a scrub failure, per 134-04 and 134-05.

Otherwise the plan executed as written. No file was weakened, no test changed, no hand-written digest.

## Known Stubs

None.

## Threat Flags

None. No new network, auth or schema surface.

## Self-Check: PASSED

- `.planning/todos/pending/2026-11-05-fix-stale-archived-verification-reports.md`: FOUND
- 134-MEASUREMENT.md `## After`: FOUND
- Commits `880561d1` and `ac52347e`: FOUND (ancestors of HEAD)
