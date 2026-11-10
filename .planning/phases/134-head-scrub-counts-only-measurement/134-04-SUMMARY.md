---
phase: 134-head-scrub-counts-only-measurement
plan: 04
subsystem: privacy-scrub
tags: [head-scrub, live-files, tracer, counts-only, no-assertion-weakened]
status: complete

requires:
  - phase: 134-03
    provides: baseline measurement, pre-edit test totals, local/134 state
provides:
  - "Live tracked files outside .planning/ and CLAUDE.md hold only the synthetic set (3 test files swapped)"
affects: [134-05, 134-06, 135]

actuals:
  tokens: 17700
  tasks: 2
  commits: 2
plan_head_before: 0ce1a88d56ed48fdac923a800ba88a8f65deae72
plan_head_after: ba598722b191a93605fcce1660b6ccc9b2a4290b

key-files:
  modified:
    - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx
    - frontend/src/features/import/ImportPreviewTable.test.tsx

key-decisions:
  - "frontend/package-lock.json TEAM_ABBR hit left in place: it sits inside an integrity hash (coincidental), editing it would corrupt the lockfile"
  - "No map change was needed; no hand edits; no pins file written"

requirements-completed: []  # PRIV-01 stays open: history (Phase 135) and Plans 05-06 remain
---

# Phase 134 Plan 04: Live-file swap Summary

**Three live test files now carry only the synthetic Riverbend FC set. The tracer (team forms, LeagueStandingsTable.test.tsx) and the 22-replacement bulk swap each landed as one green commit, with every test, assertion and skip count equal to the baseline and the frontend gate reading 53 files / 675 tests as before.**

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 (tracer) | `7a157d1b` | test(134-04): swap team forms for Riverbend FC in LeagueStandingsTable.test.tsx (tracer) |
| 2 | `ba598722` | test(134-04): swap real names and team forms for the Riverbend FC set in live files |

Each passed `bash local/134-value-gate.sh` before and `--last-commit` after (clean, 186 needles, 13 values). `git ls-files local` was empty.

## Results

- Tracer: `APPLY: files_changed=1 replacements=1`; `--where` empty; `REPLACEMENT-ONLY: ok`; test counts 17/54/0 equal the baseline row; lint, serial vitest and build exit 0; Test Files 53 passed (53), Tests 675 passed (675), equal to baseline lines.
- Bulk: `APPLY: files_changed=2 replacements=22` (PlayerTable.test.tsx, ImportPreviewTable.test.tsx); both `REPLACEMENT-ONLY: ok` against the baseline commit; `--test-counts` over all three baseline test files reproduces `test-counts-baseline.tsv` byte for byte; same frontend gate result (53 / 675).
- Backend and `scripts/` trees are unchanged since the baseline commit, so `mvn verify` and the 13 script suites were not re-run (the plan makes them conditional on a change in those trees). Seed files `scripts/seed-demo.sql` and `scripts/seed-demo.sh` are byte-identical to the baseline.
- Post-apply HEAD measurement: NAME head_files 44 -> 42, TEAM head_files 47 -> 46 (the live files only). Per-player NAME HEAD files and hits now sit entirely in `.planning/` and CLAUDE.md (Plan 05): P03 7/23, P04 11/24, P06 9/19, P07 2/3, P08 8/19, P09 3/20, P10 9/45, P12 9/33, P13 13/30, P14 12/25, P16 14/178, P17 1/5, P18 5/30; P01, P02, P05, P11, P15 are 0. TEAM labels: TEAM_FULL 6/6, TEAM_W12 6/6 (was 7/7), TEAM_SLUG 39/168, TEAM_ABBR 1/1.
- Live PATH rows for NAME/TEAM outside `.planning/` and CLAUDE.md: exactly one, the lockfile (below).
- Broad EXCL rows: 29 MATCH, 1 EXCESS. Both live-path EXCL rows that read EXCESS at baseline (the P14 LAST rows) now read MATCH for the frontend test file; the remaining EXCESS is the archived verification file under `.planning/milestones/` (P14 LAST), which is Plan 05 scope and expected to resolve with its apply.

## Dispositions

- **D-05 behavior-bearing TEAM_SLUG files: 0.** No workflow, deploy script, nginx, Dockerfile, compose, `application*.yml` or `.env.example` holds a team form; no separate D-05 commit and no ci-wiring / identity-scrub re-run were needed.
- **frontend/package-lock.json (TEAM_ABBR, 1 hit):** confirmed by counts only: the hit is on one line inside an `integrity` entry (a 111-character hash line), so the abbreviation match is coincidental. Not edited (a replacement would corrupt the lockfile). This is the one live NAME/TEAM PATH row remaining at HEAD and differs from the plan's `LIVE` empty expectation by design. Phase 135 must keep the `--replace-text` history pass off integrity hashes for this needle.
- **Binary files:** TEAM_ABBR matches 12 HEAD binary files (22 binary blobs in history); not edited, carried to Phase 135.
- **Map:** unchanged (no pins file, no change to 134-MEASUREMENT.md).
- **Hand edits (local/134/hand-edits.tsv): none.** Every changed live line is a pure expressions replacement. The sort fixtures (ROST-11) and their comments in PlayerTable.test.tsx swapped consistently, so no comment became false.

## Deviations from Plan

**1. [Rule 1/accept] Lockfile hit stays.** The plan's verify expects no NAME/TEAM PATH outside `.planning/` and CLAUDE.md. The measurement needle for TEAM_ABBR is a short case-sensitive abbreviation that coincides with characters of an integrity hash, so the row cannot be cleared without corrupting the lockfile. Recorded as a named residual for Phase 135 (the needle should be narrowed or the pass should skip lockfile integrity lines). The verify's `LIVE` emptiness check therefore reads one row, and the rest of its checks hold.

Otherwise the plan executed as written.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- Commits `7a157d1b` and `ba598722` are ancestors of HEAD; the three swapped files exist; `git ls-files local` prints nothing.
- `--test-counts` over the baseline paths reproduces the baseline; vitest Tests/Test Files lines equal the baseline lines.
