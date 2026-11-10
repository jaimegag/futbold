---
phase: 135-history-rewrite-reference-repoint
plan: 03
subsystem: privacy
tags: [post-rewrite-measurement, counts-only, image-eye-check, d-11, d-12]
status: complete

requires:
  - phase: 135-02
    provides: the rewritten history (3708 commits, 43 tags), backup kept until Phase 136
provides:
  - post-rewrite measurement: 30 of 30 ten-run SCOPE cells read 0 in scope all
  - kept-label (D-01) rows nonzero by design, TEAM_ABBR residual confined to package-lock integrity lines and binaries
  - six substituted paths at 1 version each, test-game-9v9.csv at 2 (D-07, D-08)
  - operator eye check of all 15 distinct image blobs (D-12): 9 synthetic, 6 diagram
affects: [135-04, 135-05, 136]

actuals:
  tokens: 4000
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Measure the rewritten history with the same instrument as the before run, then put pixels in front of the human, because text counts cannot read an image"

key-files:
  created:
    - .planning/phases/135-history-rewrite-reference-repoint/135-03-SUMMARY.md
  modified:
    - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md

key-decisions:
  - "D-11 checkpoint 2 / D-12 answered by the operator, verbatim: approve — all synthetic or diagram"
  - "Verdict mapping: NN 06, 07, 08, 09, 11, 13 are diagrams (D-09); NN 01-05, 10, 12, 14, 15 are synthetic"

requirements-completed: []

plan_head_before: 68acb401b19cba333d1ffcc2e4c19de5990fdab7
plan_head_after: 712b363c
commits: 2
---

# Phase 135 Plan 03: Post-rewrite measurement and image eye check Summary

The rewritten history measures 0 in all 30 category x scope cells, the three kept deploy labels stay nonzero by
design, and the operator approved all 15 distinct images as synthetic or diagram before any repoint commit.

## What was done

- **Task 1 (commit ec91b788):** ten-run measurement (scope all, 10 values, 184 expressions, 1 head, 43 tags,
  0 remotes): 30 of 30 SCOPE cells 0 (`T1-TEN-ZERO-OK`). Kept run: SQL_INSTANCE, WIF_POOL and WIF_PROVIDER
  nonzero at HEAD, NAME and TEAM 0. TEAM_ABBR: 7 integrity blobs / 12 hits unchanged, 0 off-integrity hits,
  binary blobs 22 to 13 (38 hits). Each of the 6 substituted paths has 1 version equal to its pre-rewrite
  HEAD blob; `test-game-9v9.csv` keeps 2. `IMAGES distinct` 24 to 15 (`T1-RESIDUALS-OK`). The 15 distinct
  image blobs were exported to the session scratchpad with a manifest in `local/135/` (`T1-RECORD-OK`).
- **Task 2 (checkpoint:decision, blocking-human):** operator response, verbatim:
  `approve — all synthetic or diagram`.
- **Task 3 (commit 712b363c):** `## Image check (D-12)` appended to `135-MEASUREMENT.md`, one row per manifest
  row (NN, path, versions of path, verdict), `Images checked: 15; synthetic: 9; diagram: 6.`, checkpoint date
  2026-11-09. The export folder was deleted. Value gate clean before and after (`--last-commit`).
  `T3-EYECHECK-OK`.

## Deviations from Plan

None - plan executed exactly as written.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or schema; the plan handles no untrusted external input.

## Notes

- PRIV-03 and SEC-05 are deliberately not marked complete here; the phase close does that (see the 135-02 SUMMARY).
- No push was made. The pre-rewrite backup stays in place until Phase 136.
