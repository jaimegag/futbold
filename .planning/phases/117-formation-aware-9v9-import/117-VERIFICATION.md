---
phase: 117-formation-aware-9v9-import
verified: 2026-10-07T19:05:00Z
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
covered_digest: "v2:sha256:62083d84358de2d9cd38113c8c1c43a1fdef81056d6628015d57a22b2c74590f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 13/13
  gaps_closed:
    - "A 9v9 confirm whose CSV columns contradict the chosen formation is refused, not silently stored under the wrong roles (D-117-14; 117-UAT.md test 1, review WR-01)"
    - "Operator decision on WR-01 (the prior report's only human_verification item): option (b) chosen, recorded as D-117-14 in 117-CONTEXT.md, built in 117-05, proven in the real app in 117-06"
  gaps_remaining: []
  regressions: []
---

# Phase 117: Formation-Aware 9v9 Import Verification Report

**Phase Goal:** A manager importing a 9v9 SubTime CSV can say which formation the team played, and the position minutes land under that formation's roles with no hand-editing of the CSV. The phase opens with an options assessment and an operator decision, and builds only the option the operator picks.
**Verified:** 2026-10-07T19:05:00Z
**Status:** passed
**Re-verification:** Yes. This follows gap-closure plans 117-05 (code) and 117-06 (real-app proof).

## Re-verification focus

The prior report (status `human_needed`, 13/13) had one open item: the operator's decision on review
WR-01. UAT then recorded it as a gap. The operator chose option (b), and CONTEXT recorded it as
D-117-14. ROADMAP criterion 3 was reworded to match. This round checks that gap at all three levels
(exists, substantive, wired) plus behavior. Every previously passing truth gets a regression check
against the diff since `dcb60730`, which touches five backend files and no frontend file.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-17: an options assessment exists, and the operator's pick is recorded before any import code. | ✓ VERIFIED (regression) | 117-CONTEXT.md D-117-01 is unchanged. It holds the A–D table, Option B is chosen, and "Where translation applies" cites D-116-01. |
| 2 | SC2: the formation is chosen in the import flow; 1-2-1-2-2-1 is the default and equals Phase 116's result. | ✓ VERIFIED (regression) | No frontend file changed since the prior verification (`git diff --stat dcb60730 HEAD -- frontend` is empty). `confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles` (`CsvImportServiceTest.java:290`) is green in this run. |
| 3 | SC3 **as amended by D-117-14**: under 1-3-2-3, LF/RF→LW/RW plus the pinned differences, with no CSV edit. A 9v9 CSV whose own columns contradict the chosen formation (non-zero CB/CF under 1-2-1-2-2-1, CM/ST under 1-3-2-3) is refused with a 400 that names the column and points at the Formation picker, and nothing is stored. | ✓ VERIFIED | `confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault` (`:757`) parses the committed fixture unedited. Under the default it gets the exact 400 naming `CB` and the picker, then `verifyNothingWritten()`, which asserts no match save, no stat save, no CSV_IMPORT wipe and no event wipe. Under 1-3-2-3 it saves the exact map (Theo LB/CB, Milo CM 40, Silas LW/ST) and the formation `1-3-2-3`. The reverse direction is `confirm_9v9DefaultFixtureUnder1323_isA400AndWritesNothing` (`:814`), which gives the exact 400 naming `CM`. Both are green in the verifier's run. |
| 4 | SC4: 7v7 is unchanged; create mode applies the formation once the tournament is known; usable at 360–390px. | ✓ VERIFIED (regression) | `rejectColumnsOfTheOtherFormation` returns immediately when `squadSize != 9` (`CsvImportService.java:264`). The formationMatrix rows for 7, 11 and NULL are still green. The frontend is untouched, so plan 04's real-Chrome layout evidence at 360/390 still applies. Real DB: match 12 (7v7) still has formation NULL. |
| 5 | SC5: `mvn -B verify` and the frontend gate pass; V17 carries the formation. | ✓ VERIFIED | **Re-run by the verifier** in a clean scratch worktree at HEAD `7fb5e5bc` (kept away from the orchestrator's devtools backend): Surefire `Tests run: 199, Failures: 0`, Failsafe `Tests run: 100, Failures: 0`, `BUILD SUCCESS`, RC 0. All **nine** ITs ran: PlayerViewControllerIT 36, PlayerViewDeactivatedResolutionIT 2, MatchControllerIT 23, V17MatchFormationMigrationIT 1, V13BackfillMigrationIT 1, TournamentControllerIT 23, V16PositionRewriteMigrationIT 1, AggregateStatsControllerIT 5, PlayerControllerIT 8. Frontend: no frontend byte changed since the prior verifier's green `lint` / `test` (604/604) / `build` run at `dcb60730`, so that result still stands. |
| 6 | D-117-02: V17 adds a nullable, CHECK-constrained column and backfills exactly the 9v9 matches. | ✓ VERIFIED (regression) | V17 is unchanged. `V17MatchFormationMigrationIT` is green. Real DB: futbold_demo is at Flyway 17, and the dev DB `futbold` is still at 15 (by `installed_rank`). |
| 7 | D-117-03/11: the match API returns `formation`; the match form cannot set it. | ✓ VERIFIED (regression) | MatchControllerIT 23/23 green. |
| 8 | D-117-12/13: formation resolved before the first write; unknown and non-9v9 values are 400s. | ✓ VERIFIED (regression) | `resolveFormation` is unchanged (`:229-243`) and still called before any save (`:307`). |
| 9 | D-117-06: under 9v9 1-3-2-3, one LM+RM pair sums into CM; every other collision is a 400. | ✓ VERIFIED | The guard is unchanged (`:200-206`). `confirm_1323_collisionOutsideTheLmRmPair_isStillA400` (`:916`) pins LF+LW→LW as the collision 400. A CM column next to LM/RM is now refused earlier by D-117-14 (`confirm_1323_cmAlongsideLmOrRm_isRefusedByTheFormationCheck`, `:550`), which is still a 400 with nothing stored. Real DB: Milo has CM 40 on match 11. |
| 10 | D-117-07: CF→ST in every format/formation at the translator. | ✓ VERIFIED (regression) | The translator is unchanged since `dcb60730`. Under 9v9 1-2-1-2-2-1 a non-zero CF is now refused before translation, as designed (review IN-02 note). |
| 11 | D-117-09/11 frontend picker behavior. | ✓ VERIFIED (regression) | Frontend is byte-identical to the prior verified state. |
| 12 | A rejected confirm rolls back as a unit. | ✓ VERIFIED (regression) | `confirm` is still `@Transactional` (`:281`). The D-117-14 400 fires before any write, so no rollback is needed. |
| 13 | Same-formation re-import is idempotent. | ✓ VERIFIED (regression) | Test green. futbold_demo match 11 is still `1-3-2-3` with import_log 2. |
| 14 | **D-117-14 (gap truth):** the check reads the *resolved* formation, so every resolution path is covered (create default, create sent, attach keep-stored, attach fallback, attach override). It runs before the first write, ignores zero-minute columns, and never infers or switches the formation. | ✓ VERIFIED | Code: `rejectColumnsOfTheOtherFormation(req.players(), squadSize, formation)` at `:309`, after `resolveFormation` (`:307`) and before `matchRepository.save` (`:322`/`:331`) and the attach wipes (`:334-336`). The method only throws; it never assigns the formation. Tests: the 7-row matrix `confirm_9v9_columnOnlyTheOtherExportHas_isA400BeforeAnyWrite` covers all five paths, and asserts that the stored attach formation is unchanged. The 2-row `confirm_9v9_zeroMinuteColumnOfTheOtherExport_isIgnored` covers zero-minute columns. **Independent red-check by the verifier:** commenting out the call at `:309` turned `CsvImportServiceTest` to `Tests run: 60, Failures: 11`, including both fixture round trips. That matches 117-05's mutation (a) count exactly. Restored, scratch worktree removed. |
| 15 | **IN-01 (folded into D-117-14):** editing a tournament's squad size from 9 to non-9 clears its matches' formations; 9→9 and 7→9 do not; other tournaments are untouched. | ✓ VERIFIED | `TournamentService.update` (`:64-84`) captures `previousSquadSize` before the edit and calls `matchRepository.clearFormationByTournamentId(id)` only on a 9→non-9 change, inside `@Transactional`. `MatchRepository:26-29` holds the tournament-scoped `@Modifying` JPQL. `TournamentControllerIT#updateTournament_squadSizeEdit_clearsFormationOnlyWhenLeavingNine` runs 4 rows against real Postgres over HTTP, including the untouched tournament B, and is green in the verifier's `mvn -B verify` (TournamentControllerIT 23/23). |
| 16 | **Real-app proof (117-06):** WR-01's create-mode repro and an attach-mode mismatch both show the D-117-14 400 verbatim in the dialog's error paragraph, and nothing is stored. | ✓ VERIFIED | Wiring traced by the verifier: the reason goes through `GlobalExceptionHandler.handleResponseStatus` → `{"error": reason}` → `ApiError.message` → `ImportDialog.tsx:427-428` (`confirmMutation.isError` paragraph on the preview step). 117-06 recorded the probe 400 (exact CF text), both browser attempts' paragraph text matching character for character, scrollWidth = clientWidth (846/846), and an empty before/after fingerprint diff. **Independent read-only DB check by the verifier:** zero `%Mismatch%` matches exist in futbold_demo, match 11 is still `1-3-2-3` with 2 imports, and every match's formation and import count equal the prior report's read-back. |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | D-117-14 check, called before the first write | ✓ VERIFIED | `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS` (`:250-252`), `rejectColumnsOfTheOtherFormation` (`:262-279`), call at `:309` |
| `backend/src/main/java/com/futbold/match/MatchRepository.java` | `clearFormationByTournamentId` | ✓ VERIFIED | `@Modifying` JPQL, tournament-scoped |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | Clear on leaving 9 | ✓ VERIFIED | Wired in `update()` |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | Amended round trip, reverse fixture, matrix, zero-minute, non-pair collision | ✓ VERIFIED | 60 tests, green; red under mutation |
| `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` | IN-01 over HTTP | ✓ VERIFIED | 4 parameterized rows, green |
| Phase 01–04 artifacts (V17, translator, DTOs, ImportDialog, types, fixtures) | Unchanged from the prior verification | ✓ VERIFIED | Regression check only. The translator, DTO, V17 and frontend are untouched since `dcb60730` |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `resolveFormation` result | `rejectColumnsOfTheOtherFormation` | same `formation` local, before the first save | ✓ WIRED | `:307-309` |
| D-117-14 `ResponseStatusException` reason | ImportDialog preview error paragraph | `GlobalExceptionHandler` `body.error` → `ApiError.message` | ✓ WIRED | Code traced; observed verbatim in the real app (117-06) |
| `TournamentService.update` (9 → non-9) | `matches.formation` | `clearFormationByTournamentId` in the same transaction | ✓ WIRED | IT green |
| ImportDialog picker → confirm → translator → `matches.formation` | (prior links) | unchanged | ✓ WIRED | Regression |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| Dialog error paragraph | `confirmMutation.error.message` | backend 400 `error` body, D-117-14 reason | Yes (117-06 verbatim; probe) | ✓ FLOWING |
| Stored position minutes | `translated` | CSV labels × resolved formation, gated by D-117-14 | Yes (futbold_demo matches 10/11 read back) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Backend unit + IT gate | `mvn -B verify` in a scratch worktree at `7fb5e5bc` | 199 / 100, 0 failures, 9 ITs, BUILD SUCCESS | ✓ PASS |
| D-117-14 check is load-bearing | comment out the `:309` call, then `mvn -B test -Dtest=CsvImportServiceTest` | 60 run, 11 failures (both fixture round trips + matrix + CM-alongside rows); restored | ✓ PASS (red as expected) |
| No mismatched import persisted | read-only `psql futbold_demo` | 0 `%Mismatch%` matches; 10=`1-2-1-2-2-1`, 11=`1-3-2-3` (2 imports), 12=NULL | ✓ PASS |
| Per-formation roles still stored | read-only `psql` on matches 10/11 | 11: Theo LB 40/CB 20, Milo CM 40, Silas LW 26/ST 24 | ✓ PASS |
| Dev DB untouched | `psql futbold` latest Flyway by `installed_rank` | 15 | ✓ PASS |

### Probe Execution

Step 7c: SKIPPED. The phase declares no `probe-*.sh` scripts. 117-06's "PROBE_OK" is an inline HTTP
probe, not a probe script. Its result is corroborated above by the verifier's own red-check and DB read.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| IMPT-17 | 117-01, 117-02 | Options assessed; operator picks before build | ✓ SATISFIED | Truth 1 |
| IMPT-18 | 117-01 … 117-06 | 9v9 formation choice; per-formation role maps; 1-2-1-2-2-1 default = D-96-04; 1-3-2-3 LF/RF→LW/RW | ✓ SATISFIED | Truths 2–4, 8–11, 14–16 |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-17 and IMPT-18 to Phase 117, and every
plan's `requirements:` field draws from those two.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| All five files changed in 117-05 | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` | — | None found |
| `TournamentService.java` / `MatchRepository.java` | 77-82 / 26-29 | Re-review IN-01: a 9 → 7 → 9 squad-size round trip erases stored formations; the stored roles then disagree with NULL (read as default) | ℹ️ Info | Nothing displays `formation` yet. A re-import is refused loudly by D-117-14 rather than mis-stored. Named-residual candidate |
| `PositionLabelTranslator.java` | class javadoc | Re-review IN-02: the table presents three 9v9 cells that confirm can no longer reach (CB/CF under 1-2-1-2-2-1, CM/ST under 1-3-2-3) | ℹ️ Info | Documentation only; behavior is correct. Named-residual candidate |
| futbold_demo match 10 (data, not code) | — | Holds a 1-3-2-3 CSV stored under 1-2-1-2-2-1 roles (Theo LCB, Milo LM/RM, Silas LCM). 117-04 created it before D-117-14 existed | ℹ️ Info | Throwaway demo DB (CLAUDE.md § Database). No code path can create this state any more |

Neither info item is a gap. CLAUDE.md calibration rule 2 allows one gap-closure round per phase, and
117-05 was that round. Both items fit as named residuals, which is what the re-review itself
recommends. The 117-05 SUMMARY already names the check's two residuals: a false accept when every
foreign-column minute belongs to unmapped players, and a false reject on a mid-match formation switch.

### Human Verification Required

None. The prior report's only item, the WR-01 operator decision, has been resolved: the operator chose
(b), recorded as D-117-14, 117-05 built it, and 117-06 observed it in the real app. The phase has two
real-browser items. 117-04's layout and E2E checks ran in real Chrome and were accepted by the prior
verification, and the frontend has not changed since. 117-06's 400 rendering also ran in real Chrome,
with verbatim text, widths, and a fingerprint diff. No `<human-check>` remains unexecuted.

### Gaps Summary

The UAT gap is closed. A 9v9 confirm whose CSV columns belong to the other formation's export is now
refused with a 400 before any write. The 400 names the column and the Formation picker. This holds on
every formation-resolution path. The verifier confirmed it in four ways:
- the code path, read directly
- a passing `mvn -B verify` at HEAD
- an independent mutation that turns 11 tests red
- a read-only database check that nothing was stored

All five ROADMAP success criteria are met, including criterion 3 as amended. Both requirements are
satisfied.

**Housekeeping, not a verification item:** 117-REVIEW-DISPOSITION.md still lists the re-review's
IN-01 and IN-02 as `open`. Under CLAUDE.md rule 2, record them as `deferred`, with the reason
"named residual" in the Source cell, before closing the phase.

---

_Verified: 2026-10-07T19:05:00Z_
_Verifier: Claude (gsd-verifier)_
