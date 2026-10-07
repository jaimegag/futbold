---
phase: 117-formation-aware-9v9-import
verified: 2026-10-07T19:50:00Z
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
covered_digest: "v2:sha256:72562454d056575bff02ebd21e4cf3685d1b92469c70ef83dd10ebd04117aecc"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 16/16
  trigger: "verification.status read `stale` after 06af9d41 (re-review IN-01/IN-02 follow-up) changed covered source files"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  truths_amended:
    - "Truth 15 (IN-01) restated to the superseding operator decision: a squad-size edit no longer clears matches.formation; the match API reports formation only while the tournament is 9v9, so 9 -> 7 -> 9 restores it"
---

# Phase 117: Formation-Aware 9v9 Import Verification Report

**Phase Goal:** A manager importing a 9v9 SubTime CSV can say which formation the team played, and the position minutes land under that formation's roles with no hand-editing of the CSV. The phase opens with an options assessment and an operator decision, and builds only the option the operator picks.
**Verified:** 2026-10-07T19:50:00Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 16/16, at `11c2358e`) went stale when `06af9d41` changed covered files to act on re-review IN-01 and IN-02.

## Re-verification focus

`06af9d41` changes four production files, one test, and two phase docs:

- `TournamentService.update` no longer captures the previous squad size or clears formations.
- `MatchRepository.clearFormationByTournamentId` (and the `Modifying` import) is deleted.
- `MatchService.toMatchResponse` now emits `formation` only when `tournament.squadSize == 9`, and `null` otherwise.
- The `PositionLabelTranslator` class javadoc gains a D-117-14 paragraph. This is a comment only.
- `TournamentControllerIT` replaces the 4-row clear test with a 4-row hide test and adds a 9 -> 7 -> 9 round-trip test.
- `117-CONTEXT.md` adds a "Superseded 2026-10-07" note under D-117-14. `117-REVIEW-DISPOSITION.md` marks IN-01 and IN-02 `fixed`.

This round fully re-checks truth 15 (IN-01, restated to the new decision) and truth 6/7 (the D-117-02 "non-9v9 holds NULL" property, which has moved from the column to the API). It also checks the attach-mode picker seed against the new read gate. Every other truth gets a regression check. No frontend file changed since `dcb60730` (`git diff --stat dcb60730 HEAD -- frontend` is empty).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / IMPT-17: an options assessment exists, and the operator's pick is recorded before any import code. | ✓ VERIFIED (regression) | 117-CONTEXT.md D-117-01 is unchanged by `06af9d41`, whose only CONTEXT edit is the D-117-14 "Superseded" note. |
| 2 | SC2: the formation is chosen in the import flow; 1-2-1-2-2-1 is the default and equals Phase 116's result. | ✓ VERIFIED (regression) | Frontend untouched. `CsvImportServiceTest` 60/60 is green in the verifier's `mvn -B verify`. The verifier also re-ran `npx vitest run src/features/import`: 3 files, 18/18 green, including ImportDialog's 12. |
| 3 | SC3 as amended by D-117-14: 1-3-2-3 translates LF/RF→LW/RW plus the pinned differences, with no CSV edit. A 9v9 CSV whose columns contradict the chosen formation gets a 400 naming the column and the picker, and nothing is stored. | ✓ VERIFIED (regression) | `CsvImportService` was not touched by `06af9d41`. Both fixture round trips and the D-117-14 matrix are inside the green `CsvImportServiceTest` 60/60. The IN-02 javadoc paragraph is comment-only and describes the code accurately: `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS` refuses CB/CF under 1-2-1-2-2-1 and CM/ST under 1-3-2-3 before translation (`CsvImportService.java:250-252, 309`). |
| 4 | SC4: 7v7 is unchanged; create mode applies the formation once the tournament is known; usable at 360–390px. | ✓ VERIFIED (regression) | `resolveFormation` returns null and `rejectColumnsOfTheOtherFormation` returns early when `squadSize != 9` (`:239`, `:264`). The frontend is byte-identical, so plan 04's real-Chrome evidence at 360/390 still applies. |
| 5 | SC5: `mvn -B verify` and the frontend gate pass; V17 carries the formation. | ✓ VERIFIED | **Re-run by the verifier** in a clean scratch worktree at HEAD `06af9d41`. Surefire: `Tests run: 199, Failures: 0`. Failsafe: `Tests run: 101, Failures: 0`. `BUILD SUCCESS`, RC 0. All **nine** ITs ran: PlayerViewControllerIT 36, PlayerViewDeactivatedResolutionIT 2, MatchControllerIT 23, V17MatchFormationMigrationIT 1, V13BackfillMigrationIT 1, TournamentControllerIT **24** (was 23; +1 round-trip test), V16PositionRewriteMigrationIT 1, AggregateStatsControllerIT 5, PlayerControllerIT 8. Frontend: no byte changed since the green full `lint` / `test` / `build` at `dcb60730`, and the import feature suite was re-run green here. |
| 6 | D-117-02: V17 adds a nullable, CHECK-constrained column and backfills exactly the 9v9 matches; a non-9v9 match carries no formation. | ✓ VERIFIED | V17 is unchanged and `V17MatchFormationMigrationIT` is green. The "non-9v9 holds NULL" half now holds **at the API** rather than in the column, as the Superseded note records. The column can only diverge from the API after a squad-size edit away from 9, and `toMatchResponse` is the only reader that emits `formation`. `grep getFormation src/main/java` finds exactly two call sites: `MatchService.java:314` (the gated read) and `CsvImportService.java:308` (the import's keep-stored resolution, which only runs when squad size is 9 and otherwise resolves to and writes NULL). |
| 7 | D-117-03/11: the match API returns `formation`; the match form cannot set it. | ✓ VERIFIED (regression) | MatchControllerIT 23/23 is green. Its formation test's tournament is created with `squadSize = 9` (`MatchControllerIT.java:81`), so the read gate passes the stored value through, as asserted at `:137/:142/:150/:153`. |
| 8 | D-117-12/13: formation is resolved before the first write; unknown and non-9v9 values are 400s. | ✓ VERIFIED (regression) | `resolveFormation` (`:229-243`) is unchanged and still called at `:307`, before any save. |
| 9 | D-117-06: under 9v9 1-3-2-3, one LM+RM pair sums into CM; every other collision is a 400. | ✓ VERIFIED (regression) | Unchanged code; inside the green CsvImportServiceTest. |
| 10 | D-117-07: CF→ST in every format/formation at the translator. | ✓ VERIFIED (regression) | Only the javadoc changed. PositionLabelTranslatorTest 73/73 is green. |
| 11 | D-117-09/11: frontend picker behavior. | ✓ VERIFIED | Frontend is unchanged. The attach seed was checked against the new read gate. `ImportDialog.tsx:63-66` shows the picker only when the match's tournament `squadSize === 9`. It seeds from `selectedMatch?.formation ?? DEFAULT_FORMATION`. The gate returns the stored value exactly when the tournament is 9v9, which is exactly when the picker is visible. For non-9v9 the API gives null, the picker is hidden, and `formation: showFormation ? formation : undefined` (`:224`) sends nothing. So the seed equals the stored value whenever it matters. ImportDialog's attach tests (Stored Flat FC → 1-3-2-3, No Formation FC → default, Seven Side FC → no field) are green. One narrow cache window is recorded under Anti-Patterns as ℹ️ Info. |
| 12 | A rejected confirm rolls back as a unit. | ✓ VERIFIED (regression) | `confirm` is still `@Transactional` (`:281`). The D-117-14 400 fires before any write. |
| 13 | Same-formation re-import is idempotent. | ✓ VERIFIED (regression) | Inside the green CsvImportServiceTest. |
| 14 | D-117-14: the signature check reads the resolved formation on every resolution path, runs before the first write, ignores zero-minute columns, and never infers or switches the formation. | ✓ VERIFIED (regression) | `CsvImportService.java` was not touched by `06af9d41`. The call order `resolveFormation` (`:307`) → `rejectColumnsOfTheOtherFormation` (`:309`) → first save (`:322`/`:331`) is intact. The prior round's red-check (11 failures with the `:309` call removed) applies to byte-identical code. |
| 15 | **IN-01, as superseded 2026-10-07:** a squad-size edit leaves `matches.formation` untouched. The match API reports `formation` only while the tournament is 9v9 (null for 7/11). A 9 → 7 → 9 round trip restores the stored value, and other tournaments are unaffected. | ✓ VERIFIED | **Code:** `TournamentService.update` (`:64-79`) no longer reads the previous squad size or calls any clear. `clearFormationByTournamentId` is gone (`grep -rn clearFormationByTournamentId backend/src` is empty). `MatchService.java:314` gates on `Integer.valueOf(9).equals(m.getTournament().getSquadSize())`, which is null-safe for a NULL squad size. `Match.tournament` is `nullable = false`, and `toMatchResponse` already dereferenced the tournament for `getName()`, so the gate adds no new lazy-load or NPE exposure. **Tests:** `updateTournament_squadSizeEdit_hidesFormationOnlyWhileNotNine` has 4 rows (9→7, 9→11, 9→9, 7→9). Each asserts the API value for match A, the API value for tournament B's match (still `1-3-2-3`), and the stored column for A (unchanged). `updateTournament_squadSizeRoundTrip_nineSevenNine_restoresFormation` asserts null at 7 and `1-3-2-3` back at 9. Both are green in the verifier's run. **Independent red-check by the verifier:** with `:314` reverted to a bare `m.getFormation()` in the scratch worktree, `mvn -B verify -Dit.test=TournamentControllerIT` gave `Tests run: 24, Failures: 3`: rows [1] 9→7 and [2] 9→11 at `:142`, and the round trip at `:154`. That matches the orchestrator's count. Reading the tests also shows that reintroducing the lossy clear would fail the round trip and the stored-column assertion (`:144-145`). Worktree removed afterwards. |
| 16 | Real-app proof (117-06): WR-01's create-mode repro and an attach-mode mismatch both show the D-117-14 400 verbatim in the dialog, and nothing is stored. | ✓ VERIFIED (regression) | The wiring (`GlobalExceptionHandler` → `ApiError.message` → `ImportDialog.tsx` preview error paragraph) and the import path are untouched by `06af9d41`. 117-06's real-browser evidence still applies. |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/src/main/java/com/futbold/match/MatchService.java` | `formation` emitted only for a 9v9 tournament | ✓ VERIFIED | `:312-314`, on the single `toMatchResponse` mapper used by all match endpoints (`:33, :50, :57, :79, :97, :129, :137`) |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | No formation write on a squad-size edit | ✓ VERIFIED | Clear removed; comment points at the read gate. `matchRepository` is still used (`:142`, `:260`), so the field is not orphaned |
| `backend/src/main/java/com/futbold/match/MatchRepository.java` | `clearFormationByTournamentId` removed | ✓ VERIFIED | No remaining references anywhere in `backend/src` |
| `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` | IN-02 javadoc | ✓ VERIFIED | Lines 31-33. Comment only; matches `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS` |
| `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` | Hide-while-not-9 matrix + 9→7→9 round trip over HTTP | ✓ VERIFIED | 24/24 green; 3 red under mutation |
| `.planning/phases/117-formation-aware-9v9-import/117-CONTEXT.md` | Superseded note under D-117-14 | ✓ VERIFIED | Lines 133-137 |
| Phase 01–06 artifacts (V17, CsvImportService, DTOs, ImportDialog, types, fixtures) | Unchanged | ✓ VERIFIED | Regression only |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `Tournament.squadSize` | `MatchResponse.formation` | `toMatchResponse` ternary | ✓ WIRED | `MatchService.java:314`; IT-proven, red-checked |
| `GET /api/matches` (`matchesApi.getAll`) | ImportDialog attach seed | `selectedMatch?.formation` | ✓ WIRED | `ImportDialog.tsx:51-66`; the visibility predicate (`squadSize === 9`) matches the backend gate |
| `matches.formation` (stored) | Attach keep-stored resolution | `existing.getFormation()` → `resolveFormation` | ✓ WIRED | `CsvImportService.java:307-308`; reads the column directly, so a restored 9v9 tournament imports under the restored formation |
| `resolveFormation` result | `rejectColumnsOfTheOtherFormation` | same local, before first save | ✓ WIRED | `:307-309`, unchanged |
| D-117-14 400 reason | ImportDialog preview error paragraph | `GlobalExceptionHandler` → `ApiError.message` | ✓ WIRED | Unchanged |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| Match API `formation` | `m.getFormation()` gated by `m.getTournament().getSquadSize()` | `matches.formation` + `tournaments.squad_size` (Postgres) | Yes (TournamentControllerIT reads it over HTTP on real Postgres) | ✓ FLOWING |
| Attach picker seed | `selectedMatch.formation` | `GET /api/matches` | Yes | ✓ FLOWING |
| Stored position minutes | `translated` | CSV labels × resolved formation, gated by D-117-14 | Yes (unchanged) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Backend unit + IT gate | `mvn -B verify` in a scratch worktree at `06af9d41` | Surefire 199 / Failsafe 101, 0 failures, 9 ITs, BUILD SUCCESS, RC 0 (no infra flake, first attempt) | ✓ PASS |
| The read gate is load-bearing | Revert `MatchService.java:314` to `m.getFormation()`, then `mvn -B verify -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` | 24 run, 3 failures (9→7, 9→11, round trip); worktree discarded | ✓ PASS (red as expected) |
| Frontend import feature | `npx vitest run src/features/import` | 3 files, 18/18 passed | ✓ PASS |
| Dead code removed | `grep -rn clearFormationByTournamentId backend/src` | no matches | ✓ PASS |
| Repo left clean | `git worktree list`, `git status --porcelain` | main only; clean | ✓ PASS |

### Probe Execution

Step 7c: SKIPPED. The phase declares no `probe-*.sh` scripts.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| IMPT-17 | 117-01, 117-02 | Options assessed; operator picks before build | ✓ SATISFIED | Truth 1 |
| IMPT-18 | 117-01 … 117-06 | 9v9 formation choice; per-formation role maps; 1-2-1-2-2-1 default = D-96-04; 1-3-2-3 LF/RF→LW/RW | ✓ SATISFIED | Truths 2–4, 8–11, 14–16 |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-17 and IMPT-18 to Phase 117.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| All five code files changed in `06af9d41` | — | `TBD`/`FIXME`/`XXX`/`TODO`/`HACK` | — | None found |
| `frontend/src/features/tournament/useTournamentMutations.ts` + `ImportDialog.tsx` | `:19` / `:51-66` | A tournament update invalidates `tournaments.all` but not `matches.all` (`staleTime` 60s). Within 60s of a 7 → 9 correcting edit, a cached `matches.all` fetched while the tournament was 7 carries `formation: null`. The attach picker then seeds `1-2-1-2-2-1` instead of the restored stored value, and sends it. | ℹ️ Info | Not silent. If the CSV is really 1-3-2-3, D-117-14 refuses it with a 400 that names CB and the picker, and nothing is written. If it is 1-2-1-2-2-1, the seed is correct. The window requires a 9 → 7 → 9 edit followed by an attach import within a minute, and is no worse than the pre-`06af9d41` behavior, where the clear made the seed the default permanently. Not a gap. Named-residual candidate (fix would be to invalidate `matches.all` on tournament update) |
| `TournamentService.update` / data model | — | After 9 → 7 with no re-import, `matches.formation` stays non-NULL for a now-7v7 match | ℹ️ Info | By design per the Superseded note: D-117-02's NULL property now holds at the API, and `getFormation` has no other consumer besides the 9v9-only import resolution. Recorded so a future reader of the raw column isn't surprised |

### Human Verification Required

None. `06af9d41` changes no UI. The single new behavior, the read gate, is a backend state transition (squad-size edit → API formation), and it is exercised by a passing IT that turns red when the gate is removed. No `<human-check>` block remains unexecuted.

### Gaps Summary

There are no gaps. The IN-01/IN-02 follow-up does what the operator approved:
- A squad-size edit no longer erases stored formations.
- The match API hides the formation while the tournament is not 9v9.
- A 9 → 7 → 9 correction restores the formation.
- The translator javadoc now names the cells D-117-14 makes unreachable.

The verifier confirmed this four ways: a green `mvn -B verify` at HEAD (199 + 101, all nine ITs), a mutation that turns the three new hide/restore assertions red, a code trace showing the gate sits on the only formation-emitting mapper, and a check that the attach picker's visibility rule matches the gate. All five ROADMAP success criteria and both requirements remain satisfied.

---

_Verified: 2026-10-07T19:50:00Z_
_Verifier: Claude (gsd-verifier)_
