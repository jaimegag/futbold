---
phase: 96-position-vocabulary-import-translation
plan: 02
subsystem: csvimport
tags: [csv-import, test-fixtures, pii-anonymization, java]

# Dependency graph
requires: ["96-01"]
provides:
  - "backend/src/test/resources/csvimport/test-game-9v9.csv — anonymized 9v9 SubTime fixture, current format, canonical header carrying LF/RF"
  - "backend/src/test/resources/csvimport/test-game.csv — refreshed in place, anonymized 7v7 SubTime fixture on the current format (Number column in verbose block, no Number in canonical header)"
  - "CsvImportServiceTest fixture-backed translation case proving LF/RF -> LCM/RCM end-to-end against real-shaped 9v9 data"
  - "CsvParserTest fixture-keyed assertions re-keyed to the refreshed 7v7 fixture"
  - "REQUIREMENTS.md TEST-21 — fixture anonymization/format-refresh requirement, added mid-phase by developer decision"
affects: [98]

# Actuals (#2632)
actuals:
  tokens: 9500
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Anonymized-fixture derivation pattern: copy the real export structure line-for-line via a scripted 1:1 name/number substitution table, never hand-retype a multi-hundred-line whitespace-sensitive CSV"

key-files:
  created:
    - backend/src/test/resources/csvimport/test-game-9v9.csv
  modified:
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
    - backend/src/test/resources/csvimport/test-game.csv
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Task 2 checkpoint: developer selected Option A — 'Refresh, and add a requirement line' — for the test-game.csv refresh 96-CONTEXT.md's D-96-09 SCOPE NOTE left open. TEST-21 added to REQUIREMENTS.md mapped to Phase 96, marked Complete alongside IMPT-13 in this plan's execution."
  - "PD-01 (96-01's flagged assumption, exercised here): the real 9v9 export's one no-space 'Fabian.S' Subs-line spelling inconsistency was preserved verbatim in the fixture (not normalized) and pinned by an explicit assertion, per the planner's resolution in 96-02-PLAN.md."
  - "Re-derived the 7v7 fixture's Subs/Swap counts from the authored fixture rather than trusting the plan's stated numbers: 13 Sub lines / 6 Swap lines — exact match to the plan's figures, no discrepancy to reconcile."
  - "parsePlayerRows split into two assertions per the plan's explicit instruction: the starter-side check moved onto Anders (a starter in the new fixture, unlike the old fixture's sub), and the sub-side check moved onto Ingmar (30 min, absent from Starting Lineup) rather than reusing the same player for both."

requirements-completed: [IMPT-13]

coverage:
  - id: D1
    description: "A SubTime CSV in the current 9v9 format, with a canonical stats header carrying LF and RF, imports those minutes as LCM and RCM while LM and RM import unchanged — proven against a committed fixture derived from the operator's real 9v9 export"
    requirement: IMPT-13
    verification:
      - kind: unit
        ref: "CsvImportServiceTest#parse_9v9Fixture_translatesLfAndRfToLcmAndRcmWithExactMinutes"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_9v9Fixture_leavesLmAndRmUnchanged"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_9v9Fixture_noMappingCarriesTheSourceCodesLfOrRf"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both committed CSV fixtures carry fabricated player names, a fictional opponent and date, and scrubbed jersey numbers, while preserving every structural quirk of the real exports (D-96-09) — no real child's name, jersey number, opponent, or match date survives"
    requirement: TEST-21
    verification:
      - kind: other
        ref: "grep -nE for all 10 real 7v7 names / real opponent / real date against the committed test-game.csv (no matches); Task 1 acceptance criteria applied the equivalent check to test-game-9v9.csv"
        status: pass
      - kind: other
        ref: "git status --porcelain local/ (empty output, both source exports remain uncommitted)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The repo has test coverage of the SubTime format actually emitted today — test-game.csv refreshed from the older 5-code/no-Number-column format onto the current 7-code header with a Number column in the verbose block"
    requirement: TEST-21
    verification:
      - kind: unit
        ref: "CsvParserTest — all 21 tests pass against the refreshed fixture"
        status: pass
    human_judgment: false
  - id: D4
    description: "Opponent-goal and shared-first-name coverage survive the fixture swap — nine Opp Goal events and the Felix. M / Felix. S shared-token pair both carried into the refreshed fixture"
    requirement: TEST-21
    verification:
      - kind: other
        ref: "grep -c 'Opp Goal' test-game.csv == 9; CsvParserTest#parseOppGoal and #parseStartingLineup both pass against the shared-token pair"
        status: pass
    human_judgment: false

duration: ~28min (Task 1 commit to plan close; spans the Task 2 operator decision window, which is not counted as active execution time)
completed: 2026-09-16
status: complete
---

# Phase 96 Plan 02: SubTime CSV Fixture Anonymization & Format Refresh Summary

**Committed two anonymized SubTime CSV fixtures — a new 9v9 fixture proving the LF/RF-to-LCM/RCM translation end-to-end against real-shaped data, and a refresh of the aging `test-game.csv` onto the current-format 7v7 export — closing a real PII exposure (real children's first names in a committed fixture) and a zero-coverage gap on the SubTime format actually emitted today.**

## Performance

- **Task 1** (prior executor, already committed): `277ce692` — 9v9 fixture + fixture-backed translation test.
- **Task 2** (checkpoint, resolved by the developer): Option A selected — refresh `test-game.csv` and add a requirement line.
- **Task 3** (this session): `test-game.csv` refresh + `CsvParserTest` re-key, TEST-21 requirement line, full verify block.
- **Tasks:** 3 (1 auto, 1 checkpoint:decision, 1 auto)
- **Files modified:** 4 (1 new, 3 modified) plus the REQUIREMENTS.md requirement addition

## Task 2 Decision — Recorded Verbatim

**Option selected: A — "Refresh, and add a requirement line."**

The developer chose to run Task 3 (refreshing `test-game.csv`) and add a new requirement,
`TEST-21`, to `.planning/REQUIREMENTS.md` mapped to Phase 96, so the widened scope 96-CONTEXT.md's
D-96-09 SCOPE NOTE flagged is traceable rather than absorbed silently. This was a real human
decision obtained interactively by the orchestrator before this continuation agent was spawned;
this executor treated it as final and did not re-present the checkpoint.

## Accomplishments

- **Task 1 (already committed, `277ce692`):** Authored `backend/src/test/resources/csvimport/test-game-9v9.csv` from the operator's real 9v9 export (`local/Home-Ironbound-09132026_2.csv`), substituting 6 identifying fields (team, opponent, date, 14 player names, 14 jersey numbers) while preserving every structural quirk — including PD-01's deliberately-unnormalized `Fabian.S` no-space Subs-line spelling. Extended `CsvImportServiceTest` with 4 fixture-backed assertions proving the translation end-to-end against real-shaped data.
- **Task 3 (this session):** Replaced `backend/src/test/resources/csvimport/test-game.csv` in place with anonymized data derived from the operator's real current-format 7v7 export (`local/GreenAsphalt.csv`), scripted via a deterministic Python substitution (never hand-retyped, to eliminate whitespace/trailing-space transcription risk on a whitespace-sensitive parser format). Moved the canonical header from the old 5-code/no-Number format to the current 7-code header (`GK,LB,RB,LM,CM,RM,ST`) with the `Number` column correctly confined to the whitespace-indented verbose block (D-96-10).
- Re-keyed all 9 fixture-keyed tests in `CsvParserTest` (`parseMetadata` through `parseOppGoal`) to the refreshed data; confirmed via `git diff` hunk ranges that the highest touched original line (138) sits well above the inline-synthetic test boundary (line 143/`missingDateThrowsIllegalArgument`), so every inline-synthetic error-path test is untouched.
- Re-derived the Subs/Swap counts directly from the authored fixture (13 Sub lines, 6 Swap lines) rather than trusting the plan's prose — **matched exactly**, no discrepancy to reconcile.
- Split the `parsePlayerRows` starter/sub assertions across two different players (Anders for starter, Ingmar for sub) per the plan's explicit instruction, since the new fixture's first canonical row (Anders) is a starter, unlike the old fixture's equivalent row.
- Added `TEST-21` to `.planning/REQUIREMENTS.md` under a new `### Testing` section, with a traceability row, updated coverage counts (6→7 total, 6/6→7/7 mapped), and a scope note recording the Option A provenance — keeping the Status cell to the parsed enum vocabulary (`Pending`→`Complete`, never free text) and the table's column set unchanged.
- Marked both `IMPT-13` and `TEST-21` `Complete` via `gsd_run query requirements.mark-complete` (both surfaces — checkbox and traceability — applied cleanly).
- Ran the full five-command verify block: `mvn -B test` (69/69), `mvn -B test -Dtest=CsvParserTest` (21/21), `mvn -B verify` (90/90 including all seven Testcontainers ITs, Docker was up), `npm run lint && npm run test -- --no-file-parallelism && npm run build` (lint clean, 440/440 tests across 42 files, build succeeds at 2,377 modules), and `git status --porcelain local/` (empty both times).

## Task Commits

1. **Task 1: Anonymized 9v9 fixture and fixture-backed translation test** — `277ce692` (test) — prior executor, verified independently by the orchestrator before this session.
2. **Task 2: Checkpoint decision** — resolved by the developer (Option A), no code commit.
3. **Task 3: Refresh test-game.csv and re-key CsvParserTest** — `3af5c057` (test)

**Plan metadata:** committed with this SUMMARY (see below).

## Files Created/Modified

- `backend/src/test/resources/csvimport/test-game-9v9.csv` (Task 1, new) — anonymized 9v9 fixture, canonical header `GK,LB,RB,LM,CM,RM,LF,RF,ST`
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (Task 1) — fixture-backed translation case + PD-01 spelling-quirk assertion added
- `backend/src/test/resources/csvimport/test-game.csv` (Task 3, replaced in place) — anonymized 7v7 fixture on the current SubTime format, canonical header `GK,LB,RB,LM,CM,RM,ST`, `Number` column in the verbose block
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (Task 3) — 9 fixture-keyed tests re-keyed (`parseMetadata`, `parsePositions`, `parsePlayerRows`, `parseStartingLineup`, `skipVerboseBlock`, `parseSubs`, `parseGoals`, `parseAssist`, `parseOppGoal`); every test from `missingDateThrowsIllegalArgument` onward byte-unchanged
- `.planning/REQUIREMENTS.md` (Task 3) — new `### Testing` section with `TEST-21`, traceability row, updated coverage counts, scope note

## Decisions Made

- Task 2's checkpoint: developer selected Option A (see "Task 2 Decision — Recorded Verbatim" above). This continuation agent treated it as final per the dispatch instructions and did not re-present it.
- Followed D-96-09/D-96-10 exactly as locked in `96-CONTEXT.md` for both fixtures.
- The `test-game.csv` fixture was generated via a scripted Python substitution (dictionary-driven name replacement plus targeted verbose-block line replacement for jersey numbers) rather than hand-editing an 87-line whitespace-sensitive CSV, to eliminate the risk of a mistyped trailing space or indentation level silently breaking `CsvParser`'s canonical-header detection.
- `TEST-21`'s Status cell was written and updated only through the parsed enum vocabulary (`Pending`→`Complete` via `requirements mark-complete`), with the Option A provenance recorded in a footnote beneath the traceability table rather than in the cell itself, per this project's documented REQUIREMENTS.md tooling constraint.

## Deviations from Plan

None — plan executed exactly as written, including the developer's Task 2 decision. The re-derived Subs/Swap counts (13/6) matched the plan's stated figures exactly, so no reconciliation was needed.

## Issues Encountered

None. Docker was up (launched by the orchestrator in parallel with this session's dispatch) by the time Task 3's `mvn -B verify` ran, so all seven Testcontainers ITs executed rather than needing to be deferred as an infrastructure residual.

## User Setup Required

None — no external service configuration required.

## PD-01 Resolution (carried from Task 1, restated for completeness)

The 9v9 fixture preserves the real export's spelling inconsistency: the sixth player's name reads
`Fabian. S` (with a space) everywhere except one `Subs` line, which reads `Fabian.S` (no space) —
exactly as the real export has it. This is pinned by an explicit assertion in
`CsvImportServiceTest`, documenting real-world SubTime substitution-name spelling variance rather
than normalizing it away.

## Next Phase Readiness

- `IMPT-13` is now `Complete` in `.planning/REQUIREMENTS.md` — both 96-01's service-level translation and 96-02's real-shaped fixture proof are done.
- `TEST-21` is `Complete` — both fixtures anonymized, `test-game.csv` on the current SubTime format.
- Phase 96's four deferred human-check questions from Plan 01 (position picker badges, 360px reflow, pitch-diagram dot placement, matrix column order) remain outstanding and must be answered during end-of-phase UAT before Phase 96 can close.
- No further work is queued against this plan's fixtures; Phase 98's STAT-17 (real-browser pitch verification at 360px/390px) is the next dependent item.

## Self-Check: PASSED

- All 4 key-files confirmed present on disk with `[ -f ]`: `test-game-9v9.csv`, `CsvImportServiceTest.java`, `test-game.csv`, `CsvParserTest.java`.
- `git log --oneline --all --grep="96-02"` returns 2 commits: `277ce692`, `3af5c057`.
- Re-ran the plan-level `<verification>` block in full: `mvn -B test` → 69/69 pass; `mvn -B verify` → 90/90 pass (all seven ITs executed, none skipped); `npm run lint && npm run test -- --no-file-parallelism && npm run build` → lint clean, 440/440 tests, build succeeds at 2,377 modules; `git status --porcelain local/` → empty; `git check-ignore -q local/GreenAsphalt.csv` and `local/Home-Ironbound-09132026_2.csv` → both ignored.
- `git diff HEAD~1 -- backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` (against the pre-Task-3 commit) confirmed no hunk touches any line at or below `missingDateThrowsIllegalArgument` (highest touched original line: 138 of 337).
- `grep -nE` for all 10 real 7v7 player names, the real opponent (`Green Asphalt`), the real team line (`riverbendfc Kearny`), and the real match date (`2026-06-13`) against the committed `test-game.csv` — zero matches.
- REQUIREMENTS.md traceability table column set confirmed unchanged (`| Requirement | Phase | Status |`); both `IMPT-13` and `TEST-21` read exactly `Complete`.

---
*Phase: 96-position-vocabulary-import-translation*
*Completed: 2026-09-16*
