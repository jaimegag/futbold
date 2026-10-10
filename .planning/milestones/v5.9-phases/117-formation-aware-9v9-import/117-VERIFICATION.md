---
phase: 117-formation-aware-9v9-import
verified: 2026-10-09T20:42:00Z
status: passed
score: 16/16 must-haves verified
covered_files:
  - .planning/phases/117-formation-aware-9v9-import/117-01-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-01-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-02-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-02-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-03-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-03-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-04-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-04-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-05-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-05-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-06-PLAN.md
  - .planning/phases/117-formation-aware-9v9-import/117-06-SUMMARY.md
  - .planning/phases/117-formation-aware-9v9-import/117-CONTEXT.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/match/Match.java
  - backend/src/main/java/com/futbold/match/MatchDto.java
  - backend/src/main/java/com/futbold/match/MatchRepository.java
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/main/resources/db/migration/V17__add_match_formation.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java
  - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
  - backend/src/test/resources/csvimport/test-game-9v9-1323.csv
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/types/import.ts
  - frontend/src/types/match.ts
covered_digest: "v3:sha256:15c8e65b6d52b6b3363a588d2e02c879f3d7c42f15f2a5fca23b2be1b6c003a9"
covered_files_note: "Same covered set as the 648a1428 report (no REQUIREMENTS/ROADMAP/STATE). Re-fingerprinted under v3 after 7b9018a0 and e12dc657 changed three covered files."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 16/16
  trigger: "verification.status read `stale` after Phase 116 review-fix commits 7b9018a0 (WR-01) and e12dc657 (IN-02) changed covered files ImportDialog.tsx, ImportDialog.test.tsx and CsvImportServiceTest.java"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 117: Formation-Aware 9v9 Import Verification Report

**Phase Goal:** A manager importing a 9v9 SubTime CSV can say which formation the team played, and the position minutes land under that formation's roles with no hand-editing of the CSV. The phase opens with an options assessment and an operator decision, and builds only the option the operator picks.
**Verified:** 2026-10-09T20:42:00Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 16/16, written at `648a1428`) went stale because two Phase 116 review-fix commits made during the v5.9 milestone-audit cleanup touched three covered files.

## Re-verification focus

`git diff --stat 648a1428 HEAD` over the full prior `covered_files` list shows exactly three changed files:

| File | Commit | Change | Effect on Phase 117 |
|---|---|---|---|
| `frontend/src/features/import/ImportDialog.tsx` | `7b9018a0` (116 WR-01) | +12/-1. `formatSquadSize` is now read through a new `formatTournament` local. A muted `<p>` "NvN tournament" note (`squadSize ?? 7`) renders under the Tournament picker (create, `:299`) and the Match picker (attach, `:321`). | None to the Formation picker. `showFormation = formatSquadSize === 9` (`:65`), the `formation` seed (`:73-74`, `formationChoice ?? (attach ? selectedMatch?.formation ?? DEFAULT : DEFAULT)`), all four `setFormationChoice(null)` resets (`:90, :269, :286, :308`) and `formation: showFormation ? formation : undefined` (`:232`) are byte-identical in substance. `formatSquadSize` resolves to the same value as before (`tournaments.find(...)?.squadSize`). The note is a sibling text node, not a control, and it is rendered before the `{showFormation && ...}` block (`:325`). |
| `frontend/src/features/import/ImportDialog.test.tsx` | `7b9018a0` | +37. A new `describe('ImportDialog format note (116 WR-01)')` block is appended after the Formation picker block. | Additive only. No existing Formation-picker test was edited. ImportDialog went from 12 to 18 tests (4 `it.each` rows + 2 `it`). |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | `e12dc657` (116 IN-02) | 34 +/34 -. Imports sorted; `Arguments` and `Mockito.times` imported instead of fully qualified. | Mechanical. Every `-`/`+` pair in the diff is either an import line moved or a fully-qualified name shortened. No argument values, assertions or test methods changed. Still 60 tests, all green. |

No backend production code, IT, migration, fixture or pom changed since the prior verifier's `mvn -B verify` at `06af9d41` (`git diff --stat 06af9d41 HEAD -- backend/src/main backend/src/test/java/com/futbold/match backend/src/test/java/com/futbold/tournament backend/src/test/resources backend/pom.xml` is empty). That full IT run (Surefire 199 / Failsafe 101, all nine ITs, BUILD SUCCESS) therefore still applies to every IT-backed truth, and was not repeated.

Other frontend files changed since `648a1428` (`roster/GetLinkDialog*`, `roster/PlayerAvatarLink.tsx`, `stats/PositionBreakdownTable.tsx` comment-only) belong to Phases 116/119 and are outside this phase's surface.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-17: an options assessment exists, and the operator's pick is recorded before any import code. | ✓ VERIFIED (regression) | `117-CONTEXT.md` is unchanged since `648a1428`; D-117-01 records the pick. |
| 2 | SC2: the formation is chosen in the import flow; 1-2-1-2-2-1 is the default and equals Phase 116's result. | ✓ VERIFIED | Re-run here: `npx vitest run src/features/import` 3 files / 24 tests green, including all of ImportDialog's original Formation-picker tests (create mode default + pick reaches confirm). `CsvImportServiceTest` 60/60 green. The default seed (`ImportDialog.tsx:73-74`) is unchanged. |
| 3 | SC3 as amended by D-117-14: 1-3-2-3 translates LF/RF→LW/RW plus the pinned differences, with no CSV edit; a 9v9 CSV whose columns contradict the chosen formation gets a 400 naming the column and the picker, and nothing is stored. | ✓ VERIFIED (regression) | `CsvImportService.java` and `PositionLabelTranslator.java` unchanged. The fixture round trips, the D-117-14 signature matrix (`columnOnlyTheOtherExportHas`, 7 rows) and the zero-minute matrix are in the green `CsvImportServiceTest` 60/60; the IN-02 import cleanup kept every row's values verbatim. `PositionLabelTranslatorTest` 73/73 green. |
| 4 | SC4: 7v7 is unchanged; create mode applies the formation once the tournament is known; usable at 360–390px. | ✓ VERIFIED (regression) | Backend gates unchanged. Frontend: the 7v7 attach test (Seven Side FC → no Formation field) is green. The format note adds one `text-xs` line inside each picker's existing `<div>`, so the 360/390px evidence from 117-04 and the UAT is not invalidated; the note was operator-approved in-session as part of 116 WR-01. |
| 5 | SC5: `mvn -B verify` and the frontend gate pass; V17 carries the formation. | ✓ VERIFIED | Backend: the changed file is a unit test, re-run green here (`mvn -B test -Dtest=CsvImportServiceTest,PositionLabelTranslatorTest`: 60 + 73, 0 failures). No backend main/IT byte changed since the prior full `mvn -B verify` (199 + 101, nine ITs, BUILD SUCCESS). Frontend, re-run here on the changed surface: `vitest run src/features/import` 24/24, `eslint src/features/import` RC 0, `tsc --noEmit -p tsconfig.app.json` RC 0. |
| 6 | D-117-02: V17 adds a nullable, CHECK-constrained column and backfills exactly the 9v9 matches; a non-9v9 match carries no formation at the API. | ✓ VERIFIED (regression) | V17, `MatchService`, `V17MatchFormationMigrationIT` unchanged since the green full run. |
| 7 | D-117-03/11: the match API returns `formation`; the match form cannot set it. | ✓ VERIFIED (regression) | `MatchDto`, `MatchService`, `MatchControllerIT` unchanged. |
| 8 | D-117-12/13: formation is resolved before the first write; unknown and non-9v9 values are 400s. | ✓ VERIFIED (regression) | `CsvImportService` unchanged; covering unit tests green here. |
| 9 | D-117-06: under 9v9 1-3-2-3, one LM+RM pair sums into CM; every other collision is a 400. | ✓ VERIFIED (regression) | `cmAlongsideLmOrRm` rows kept verbatim through the IN-02 cleanup; green. |
| 10 | D-117-07: CF→ST in every format/formation at the translator. | ✓ VERIFIED (regression) | `PositionLabelTranslatorTest` 73/73 green. |
| 11 | D-117-09/11: frontend picker behavior (shown only for 9v9, seeded from the stored formation in attach mode, a manual pick resets on mode/tournament/match change, value sent only when shown). | ✓ VERIFIED | Primary focus of this round. Diff analysis above: every line implementing D-117-09..13 is unchanged; `formatTournament` is a pure refactor of the same lookup. Behaviorally, all 12 pre-existing ImportDialog tests (create 9v9 default + pick reaches confirm; attach Stored Flat FC → 1-3-2-3, No Formation FC → default, Seven Side FC → no field; reset paths) pass alongside the 6 new format-note tests (18/18). |
| 12 | A rejected confirm rolls back as a unit. | ✓ VERIFIED (regression) | `confirm` unchanged; `verifyNothingWritten` assertions green. |
| 13 | Same-formation re-import is idempotent. | ✓ VERIFIED (regression) | The `times(2)` capture test (now using the imported `times`) is green. |
| 14 | D-117-14: the signature check reads the resolved formation on every resolution path, runs before the first write, ignores zero-minute columns, and never infers or switches the formation. | ✓ VERIFIED (regression) | Production code byte-identical to the code the prior round red-checked; matrices green. |
| 15 | IN-01, as superseded 2026-10-07: a squad-size edit leaves `matches.formation` untouched; the match API reports `formation` only while the tournament is 9v9; 9 → 7 → 9 restores it. | ✓ VERIFIED (regression) | `TournamentService`, `MatchService`, `TournamentControllerIT` unchanged since the prior red-checked IT run. |
| 16 | Real-app proof (117-06): the D-117-14 400 shows verbatim in the dialog and nothing is stored. | ✓ VERIFIED (regression) | The error path (`GlobalExceptionHandler` → `ApiError.message` → ImportDialog preview error paragraph) is untouched by `7b9018a0`, which only adds a sibling note on the select step. 117-UAT.md is `status: complete`, 2/2 pass. |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/src/features/import/ImportDialog.tsx` | Formation picker per D-117-09..13; now also 116's format note | ✓ VERIFIED | Picker wiring unchanged (`:57-74`, `:232`, `:325-328`); note at `:66-72`, `:299`, `:321` |
| `frontend/src/features/import/ImportDialog.test.tsx` | Formation picker tests | ✓ VERIFIED | 18/18 green (12 original + 6 format-note) |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | Import + D-117-14 matrices | ✓ VERIFIED | Mechanical import cleanup only; 60/60 green |
| All other Phase 117 artifacts (V17, CsvImportService, translator, DTOs, MatchService, TournamentService, ITs, fixture, types) | Unchanged | ✓ VERIFIED | No diff since `648a1428` |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| Selected tournament (create) / selected match's tournament (attach) | Formation picker visibility | `formatTournament?.squadSize === 9` | ✓ WIRED | `ImportDialog.tsx:60-65`; same lookup as before, via the new local |
| `GET /api/matches` | Attach seed | `selectedMatch?.formation ?? DEFAULT_FORMATION` | ✓ WIRED | `:73-74`, unchanged |
| Formation picker | `POST /api/import/confirm` | `formation: showFormation ? formation : undefined` | ✓ WIRED | `:232`, unchanged; "pick reaches confirm" test green |
| `Tournament.squadSize` | `MatchResponse.formation` | `toMatchResponse` gate | ✓ WIRED | Unchanged since the IT-proven, red-checked prior round |
| `resolveFormation` | `rejectColumnsOfTheOtherFormation` → first save | same local, before any write | ✓ WIRED | Unchanged |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| Formation picker visibility + format note | `formatTournament` | `tournamentsApi.getAll` (`useQuery`) | Yes | ✓ FLOWING |
| Attach picker seed | `selectedMatch.formation` | `GET /api/matches` | Yes | ✓ FLOWING |
| Stored position minutes | translated labels | CSV × resolved formation, gated by D-117-14 | Yes (unchanged) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Changed unit test + translator | `cd backend && mvn -B -q test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` | CsvImportServiceTest 60/0, PositionLabelTranslatorTest 73/0 (surefire reports timestamped this run) | ✓ PASS |
| Import feature UI | `cd frontend && npx vitest run src/features/import` | 3 files, 24/24 (ImportDialog 18) | ✓ PASS |
| Lint on changed surface | `npx eslint src/features/import` | RC 0 | ✓ PASS |
| Type-check | `npx tsc --noEmit -p tsconfig.app.json` | RC 0 | ✓ PASS |
| Backend main/IT untouched since last full verify | `git diff --stat 06af9d41 HEAD -- backend/src/main …ITs… backend/pom.xml` | empty | ✓ PASS |

The full `mvn -B verify` was not repeated: no backend production, IT, fixture or pom byte changed since the prior green run, so it would produce no new evidence.

### Probe Execution

Step 7c: SKIPPED. The phase declares no `probe-*.sh` scripts.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| IMPT-17 | 117-01, 117-02 | Options assessed; operator picks before build | ✓ SATISFIED | Truth 1 |
| IMPT-18 | 117-01 … 117-06 | 9v9 formation choice; per-formation role maps; 1-2-1-2-2-1 default = D-96-04; 1-3-2-3 LF/RF→LW/RW | ✓ SATISFIED | Truths 2–4, 8–11, 14–16 |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-17 and IMPT-18 to Phase 117 (both `Complete`, rows 59–60).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| The three changed covered files | — | `TBD`/`FIXME`/`XXX` | — | None found |
| `frontend/src/features/tournament/useTournamentMutations.ts` + `ImportDialog.tsx` | — | Carried from the prior report: a tournament update does not invalidate `matches.all` (60s `staleTime`), so a 9 → 7 → 9 edit followed by an attach import within a minute can seed the default instead of the restored stored formation | ℹ️ Info | Unchanged by this round. Not silent: a real 1-3-2-3 CSV is refused by D-117-14 with a 400 naming the picker. Named-residual candidate, not a gap |

### Human Verification Required

None. 117-UAT.md is complete (2/2 pass). The only UI change since UAT is 116 WR-01's muted format note, which the operator chose and approved in-session; it does not alter any Phase 117 control, and the Formation picker's behavior is re-proven by the unchanged, green ImportDialog tests.

### Gaps Summary

No gaps and no regressions. The staleness came from two Phase 116 review fixes: `7b9018a0` adds a read-only "NvN tournament" note beside the pickers and refactors the tournament lookup into a local without changing its value, and `e12dc657` is a mechanical import cleanup of `CsvImportServiceTest`. Every D-117-09..13 line of the Formation picker is unchanged, and the targeted backend and frontend suites are green. All five ROADMAP success criteria and both requirements remain satisfied.

---

_Verified: 2026-10-09T20:42:00Z_
_Verifier: Claude (gsd-verifier)_
