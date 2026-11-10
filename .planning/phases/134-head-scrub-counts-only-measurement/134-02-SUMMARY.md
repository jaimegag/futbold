---
phase: 134-head-scrub-counts-only-measurement
plan: 02
subsystem: privacy-tooling
tags: [python3, filter-repo-semantics, list-generator, counts-only, d02-classification, local-untracked]
status: complete

requires:
  - phase: 134-01
    provides: local/134-measure.py engine, 134-apply.py, 134-value-gate.sh (the interfaces this plan extends)
provides:
  - "local/134-gen.py: operator names file to precise and broad filter-repo lists, labels sidecars and the order-preserving map (D-01, D-03, D-09, D-12, D-13, D-17, D-18)"
  - "local/134-measure.py --classify, --write-exclusions, --broad (with EXCL records) and --validate (SC2 replacement source)"
affects: [134-03, 134-04, 134-05, 134-06, 135]

actuals:
  tokens: 7832
  tasks: 2
  commits: 0
plan_head_before: d1c5c8096e483100f2cc10629f6bf5e5da9a5fa9
plan_head_after: d1c5c8096e483100f2cc10629f6bf5e5da9a5fa9

tech-stack:
  added: []
  patterns:
    - "One generator run writes the precise list and the broad list (same lines, no NARROW), so broad = precise minus narrowing by construction"
    - "Classification simulates apply order with a consumed-span mask, so a hit an earlier (longer) line replaces anyway is neither SWAP nor SKIP"
    - "Exclusions are label/form/path/count rows from the SKIP hits; --broad subtracts them and prints one EXCL record per row (MATCH, EXCESS or SHORT)"

key-files:
  created:
    - local/134-gen.py
  modified:
    - local/134-measure.py

key-decisions:
  - "Team form names are FULL, WORDS, SLUG, ABBR (digit-free, so they fit the FORM-line and classify-line patterns); the TEAM_W12 label keeps its digits"
  - "NARROW before X emits two fixed-width look-behinds, not preceded by X and not preceded by X plus one whitespace char; after X is a negative look-ahead for a whitespace run then X; both attach to every spelling line of that label and form"
  - "Pins win over rank: pinned pool players are removed from the pool and the remaining real players take the remaining pool in order"
  - "Part-form hits count as SWAP or SKIP only when no earlier line (longer form) consumes the span, matching what a real apply replaces"
  - "History columns under --broad stay raw; only HEAD or worktree file counts are reduced by exclusions (exclusions are path-scoped)"
  - "--validate checks both lists against the seed players block and the D-13 family by comparing joined lowercase letters after group references are removed"

requirements-completed: [PRIV-01, PRIV-02]

coverage:
  - id: D1
    description: "Generator: names file to precise and broad lists, labels sidecars, order-preserving map, ten forms per player, four team labels, non-ASCII spellings, exit 2 on bad input"
    requirement: PRIV-01
    verification:
      - kind: other
        ref: "Task 1 automated verify 1 and 2 (GEN-OK, APPLY-FX-OK)"
        status: pass
    human_judgment: false
  - id: D2
    description: "D-02 classification (SWAP/SKIP), exclusions by label and path, broad measurement with EXCL records, and the SC2 replacement-source validation"
    requirement: PRIV-01
    verification:
      - kind: other
        ref: "Task 2 automated verify 1 and 2 (CLASSIFY-VALIDATE-OK, BROAD-FX-OK)"
        status: pass
    human_judgment: false
---

# Phase 134 Plan 02: Generator and D-02 classification Summary

**An untracked `local/134-gen.py` turns the operator's one names file into a filter-repo-ready precise list, a broad list, labels sidecars and a frozen order-preserving map, and the engine gains `--classify`, `--write-exclusions`, `--broad` and `--validate`, all proven on synthetic fixtures applied in throwaway worktrees.**

Duration: one session. Tasks: 2 of 2. Files: 1 new and 1 extended, both untracked under `local/` (`git ls-files local` prints nothing).

## Accomplishments

- `local/134-gen.py` (427 lines): reads the names file in the 134-01 format and exits 2, naming a line number or label only, on a missing or empty file, a player-row count other than `--expect-players`, a duplicate label, a missing TEAM_FULL, TEAM_W12 or TEAM_ABBR row, a TEAM_W12 that does not open TEAM_FULL, a 2-letter abbreviation marked `i`, and a NARROW row naming an unknown label or form. Per player it emits the ten forms (five full-name shapes plus the case-insensitive catch-all, `First L.`, `F. Surname`, first name, surname) with letter-only look-arounds, whitespace runs captured and kept, and NFC, NFD and accent-stripped spellings with case variants spelled out for non-ASCII names. Team lines: TEAM_FULL and TEAM_W12 case-insensitive to `Riverbend FC`, TEAM_SLUG shape-matched to `riverbend-fc`, TEAM_ABBR case-sensitive to `RFC`. Lines are written in the specified precedence. It also writes `134-map.tsv` and prints `MAP`, `INVERSIONS` and label-only `WARN` lines.
- `local/134-measure.py` grew from 993 to 1,345 lines: `--classify` prints `SWAP|SKIP LABEL FORM PATH:LINE` and nothing else; `--write-exclusions` writes `134-exclusions.tsv` (also when it has 0 rows); `--broad` measures the broad pair minus the exclusions and prints one `EXCL` record per row; `--validate` prints `VALIDATE: ok (N expressions, M labels, K exclusion rows)` or exits 2 naming label, form and line. `--list-dir` and `--values` are now made absolute at parse time.

## Verification (token lines)

| Verify | Token | Result |
|---|---|---|
| Task 1 generator on the three-player fixture and a one-player non-ASCII fixture | `GEN-OK` | printed: 34 lines per list, ten forms per player, four team labels, map P01 3 / P02 8 / P03 5, TEAM_ABBR case-sensitive, `INVERSIONS full=0`, 3 FIRST lines for the non-ASCII name |
| Task 1 apply in a throwaway worktree | `APPLY-FX-OK` | printed: first apply `files_changed=41 replacements=157`, second `files_changed=0`, `--expect-zero NAME,TEAM` clean, main status unchanged |
| Task 2 classify, exclusions, validate | `CLASSIFY-VALIDATE-OK` | printed: before the NARROW row P03 FIRST reads SWAP; after it 16 SKIP P03 FIRST lines, 11 exclusion rows, `VALIDATE: ok (34 expressions, 7 labels, 11 exclusion rows)`, and a replacement outside the Riverbend FC set exits 2 |
| Task 2 narrowed apply and broad measure | `BROAD-FX-OK` | printed: precise and broad `--expect-zero NAME,TEAM` clean, 11 EXCL rows all MATCH, main status unchanged |

Extra spot checks (counts only, not plan verifies): before the apply the same 11 EXCL rows read 6 MATCH and 5 EXCESS, so the record does detect an unswept coincidental hit (the red check for MATCH); each generator refusal listed above exits 2 with a line-number-only message; `before X` produces a list `--validate` accepts; `git worktree list` shows only the main checkout and the scratch directory was removed.

## Task Commits

None. Both tasks change only gitignored `local/` files, so `actuals.commits` is 0. The only commit this plan makes is this SUMMARY with the STATE and ROADMAP updates.

## Decisions Made

See `key-decisions` above. The two that later plans touch: team form names are `FULL`, `WORDS`, `SLUG`, `ABBR` (Plan 03's worklist and the post-apply tables read them), and exclusions are path-scoped so the after-measure subtracts them for HEAD or worktree counts only.

## Deviations from Plan

None - plan executed exactly as written. The plan's "Not built" list was respected: no shadow check, no `TEAM_W1 AUDIT` line, and `--validate` checks only SC2's replacement source.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. The tooling reads the repo and `local/`, takes no external input and adds no network surface. T-134-20: letter-only look-arounds plus NARROW rows, proven by BROAD-FX-OK. T-134-21: classify prints label, form and path:line only, and every mode's output runs the SELF-LEAK scan. T-134-22: `--validate` exits 2 on the outside-replacement fixture. T-134-SC: no package installed.

## Next Phase Readiness

Ready for Plan 03 (the operator writes `local/134-names.tsv`; run `134-gen.py`, review the `WARN` and `INVERSIONS` lines, run `--classify`, add NARROW rows where a SWAP line is a coincidental word, regenerate, then `--write-exclusions` last and `--validate`). `--write-exclusions` must run after the final generation, because the exclusions are computed against that list.

## Self-Check: PASSED

- `local/134-gen.py` and the extended `local/134-measure.py` exist, are gitignored, and `git ls-files local` is empty.
- Verify tokens `GEN-OK`, `APPLY-FX-OK`, `CLASSIFY-VALIDATE-OK`, `BROAD-FX-OK` were printed.
- `bash local/129-value-gate.sh` exited 0 before this commit.
