---
phase: 134-head-scrub-counts-only-measurement
plan: 05
subsystem: privacy-scrub
tags: [head-scrub, planning-docs, claude-md, fingerprint-carve-out, counts-only]
status: complete

requires:
  - phase: 134-04
    provides: live-file swap, HEAD NAME/TEAM hits confined to .planning/ and CLAUDE.md
provides:
  - "No .planning/ file and not CLAUDE.md holds a NAME or TEAM hit at HEAD (SC2)"
  - "CLAUDE.md branding-drift note reworded without the real team name (D-15)"
  - "CLAUDE.md Verification fingerprints carve-out for v6.2 replacements and Phase 135 commit-map repoints (D-16)"
  - "CLAUDE.md v4 fingerprint note for gsd-core 1.20.0 (D-19)"
affects: [134-06, 135]

actuals:
  tokens: 20000
  tasks: 2
  commits: 3
plan_head_before: 90ec82f93eb4149a536088aff859304c62f8877f
plan_head_after: 065ce4ab7ef8c0ba6b65cafa282a52f60dc88f8a

key-files:
  modified:
    - CLAUDE.md
    - "84 files under .planning/ (archived milestone docs and one live doc, .planning/PROJECT.md)"

key-decisions:
  - "Local exclusions table regenerated (30 rows -> 28) after two rows went stale; see Deviations"
  - "frontend/package-lock.json TEAM_ABBR hit and 12 binary TEAM_ABBR files stay, carried to Phase 135 (unchanged from 134-04)"

requirements-completed: []  # PRIV-01/PRIV-02 stay Pending until the phase close
---

# Phase 134 Plan 05: Planning docs and CLAUDE.md Summary

**84 `.planning/` files and CLAUDE.md now hold only the synthetic Riverbend FC set, every changed path replacement-only against its parent, and CLAUDE.md gained the branding reword, the D-16 re-fingerprint carve-out and the D-19 v4 note. HEAD NAME hits: 0 files. TEAM hits: 1 file (the lockfile integrity-hash coincidence) plus 12 binaries.**

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 | `2d458334` | docs(134-05): swap real names and team forms for the Riverbend FC set in planning docs |
| 2a | `1d25c27f` | docs(134-05): swap real team forms in CLAUDE.md for the Riverbend FC set |
| 2b | `065ce4ab` | docs(134-05): branding reword, fingerprint carve-out and v4 note in CLAUDE.md (D-15, D-16, D-19) |

Each passed `bash local/134-value-gate.sh` before and `--last-commit` after (clean, 186 needles, 13 values). `git ls-files local` was empty each time. No deletions in any commit.

## Results

- Task 1: `APPLY: files_changed=84 replacements=377`, all paths under `.planning/` (including the three v5.5 phase-108 files and `.planning/PROJECT.md`). `--verify-replacement-only <parent>` printed ok for all 84. No NAME or TEAM PATH row left under `.planning/` at HEAD. No live planning doc needed a reword (no hand edit in the swap commit).
- Task 2a: 1 replacement (CLAUDE.md line 741 pre-edit: TEAM_FULL and TEAM_W12 on the same hit). `--verify-replacement-only` ok, and re-verified in a worktree at the swap commit (`REPLACEMENT-ONLY: ok CLAUDE.md`).
- Post-apply HEAD measurement by label: NAME P01..P18 all 0 files / 0 hits (NAME total 0 files). TEAM_FULL 0, TEAM_W12 0, TEAM_SLUG 0, TEAM_ABBR 1 file / 1 hit (`frontend/package-lock.json`, inside an `integrity` value, left as recorded in 134-04) plus 12 HEAD binary files, both carried to Phase 135. GCP labels untouched (not this plan's scope).
- EXCESS to MATCH: the one EXCESS row from 134-04 (P14 LAST in the archived phase-97 verification report) now reads MATCH. Broad EXCL at HEAD: 28 MATCH, 0 EXCESS, 0 SHORT.
- archive-policy: `Results: 11 passed, 0 failed`. doc-links in a clean worktree at final HEAD: `Results: 6 passed, 0 failed`. The worktree was removed afterwards.

## Hand edits (CLAUDE.md, listed by line and reason; logged in local/134/hand-edits.tsv)

| Path | Line | Reason |
|---|---|---|
| CLAUDE.md | 757 | Branding-drift line: the second mention (the value `.env.local` held) reworded to `the real team name`; the line keeps `This burned real debugging time` and now holds exactly one `Riverbend FC` (D-15). Lesson intact: shell env beats `.env.local`, inspect the live process. |
| CLAUDE.md | 546-553 | D-19: `v2, v3 or v4` and a sentence that gsd-core 1.20.0 stamps `v4:sha256:…` (`const FINGERPRINT_VERSION = 4;`, v4 being v3 with each CRLF pair hashed as LF), re-read from `verification.cjs` on 2026-11-07 |
| CLAUDE.md | 564-574 | D-16: carve-out paragraph after the "If a report is already stale" paragraph (scope a/b, mechanical proof, `verification.fingerprint` plus `covered_files_note:`, never hand-write a digest) |

No other line needed a reword: the swap made no other sentence false.

## Deviations from Plan

**1. [Rule 1 - stale measurement data] Two broad EXCL rows read SHORT after the apply.** P14 LAST in two archived phase-04 docs (04-01-PLAN.md, 04-RESEARCH.md) had an excluded count of 1 and an observed count of 0 after the apply. Counts-only diagnosis: at HEAD those lines carry P10/P12 FIRST hits in the precise run, and the apply's replacement for that FIRST form also consumed the adjacent word the broad run had counted, i.e. a longer-form replacement, exactly the scenario 134-MEASUREMENT.md anticipated for the EXCESS row. Both paths pass `--verify-replacement-only`, so the bytes are what Phase 135 will produce. Nothing leaked. The plan's fail condition (any EXCL row not MATCH) was satisfied by regenerating the local exclusions table with the shipped `--write-exclusions` after backing it up to the session scratchpad: 28 rows, 71 hits, `VALIDATE: ok (186 expressions, 22 labels, 28 exclusion rows)`, 28 MATCH. 134-MEASUREMENT.md (committed) still records the baseline table of 30 rows, which is correct as a baseline.

**2. [Environment] Counts-only boundary.** One diagnostic command that would have printed post-swap diff lines was denied by the harness; the diagnosis above was completed with `--where` line numbers and labels only. A stray file `0` created in the repo root by an awk redirect typo was deleted immediately (never staged; `git status` clean).

Otherwise the plan executed as written.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- Commits `2d458334`, `1d25c27f`, `065ce4ab` are ancestors of HEAD; `git rev-list --count 90ec82f9..HEAD` is 3 (measured).
- CLAUDE.md contains `verify-replacement-only` (1), `commit-map` (2), `covered_files_note:` (2), `FINGERPRINT_VERSION = 4` (1), `v4:sha256` (1); `git ls-files local` prints nothing; the tree is clean.
