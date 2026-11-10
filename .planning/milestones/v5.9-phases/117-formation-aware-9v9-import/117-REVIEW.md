---
phase: 117-formation-aware-9v9-import
reviewed: 2026-10-07T18:32:18Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/match/MatchRepository.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 117: Code Review Report

**Reviewed:** 2026-10-07T18:32:18Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

This review covers the 117-05 gap-closure diff since `69aa15c1`. It supersedes the prior
117-REVIEW.md, which is preserved in git history. The diff adds three things:

- **D-117-14 check:** `CsvImportService.rejectColumnsOfTheOtherFormation` refuses a 9v9 confirm
  whose CSV has columns from the other formation's export.
- **IN-01 clear:** `MatchRepository.clearFormationByTournamentId`, called from
  `TournamentService.update`, clears stored formations when a tournament leaves 9v9.
- **Tests:** the unit and IT changes that pin both.

**Prior findings carried forward:**

| Prior | Status | Evidence |
|---|---|---|
| WR-01 | Fixed | The check runs at `CsvImportService.java:309`. That is after `resolveFormation` and before the first `matchRepository.save` (`:322` / `:331`) and the attach-mode wipes (`:334-336`). It reads the *resolved* formation, so keep-stored and fallback paths are covered, not just a sent one. It skips zero-minute entries, as `translatePositionMinutes` does. The foreign sets match the two committed fixture headers: CB/CF only in `test-game-9v9-1323.csv`, CM/ST only in `test-game-9v9.csv`. |
| IN-01 | Fixed | The clear runs only on a stored 9 to non-9 change (`TournamentService.java:80`), inside the existing `@Transactional`, so the `@Modifying` JPQL has a transaction. It is scoped by tournament id. No `Match` entity is loaded in `update`, so the bulk update cannot leave a stale persistence-context copy. |
| IN-02 | Fixed (by D-117-14) | A non-zero CM under 1-3-2-3 is now refused by the signature check before the collision branch is reached. The collision 400 stays reachable only for real same-code pairs, such as LF+LW (pinned by `confirm_1323_collisionOutsideTheLmRmPair_isStillA400`). |

**Traced without finding a defect:**

- **Lookup cannot miss.** `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS.get(formation)` always hits.
  `resolveFormation` returns non-null for 9v9, and that value is a known constant (Java check) or a
  stored value (DB CHECK).
- **Null position.** A null `position` with non-zero minutes would throw an NPE in
  `Set.of(...).contains(null)`. That is not new: before this change the same payload threw an NPE
  in `translate`'s `switch`. Operator-only input.
- **IT isolation.** `TournamentControllerIT` runs its own per-class container. The new
  `matchRepo.deleteAll()` in `@BeforeEach` runs before the tournaments delete, and the only matches
  it creates have no dependent rows.
- **Matrix coverage.** The 4-row matrix covers 9→7, 9→11, 9→9 (no clear) and 7→9 (stays NULL), plus
  an untouched second tournament.
- **Test suite run.** `mvn -B test -Dtest=CsvImportServiceTest` gave 60 run, 0 failures. Run during
  this review.

**Calibration:** no untrusted external input is introduced. Both changes act on authenticated
manager input. No security findings. Neither item below needs another gap-closure round. CLAUDE.md
rule 2 allows one per phase, and 117-05 was it. Both items fit as named residuals.

## Info

### IN-01: The 9-to-non-9 clear is lossy, and a 9 → 7 → 9 round trip cannot restore it

**File:** `backend/src/main/java/com/futbold/tournament/TournamentService.java:77-82`; `backend/src/main/java/com/futbold/match/MatchRepository.java:26-29`

**Issue:** Suppose the manager sets a 9v9 tournament's squad size to 7 by mistake, saves, and
changes it back to 9. Every match in that tournament now has `formation = NULL`. The values are
gone. D-117-02 reads NULL as 1-2-1-2-2-1. But those matches' `player_match_position_minutes` rows
still hold 1-3-2-3 codes (LW/RW/LB/RB, and CM from merged LM+RM). So the stored formation now
disagrees with the stored roles.

Today nothing reads `formation` except the import dialog's attach-mode picker seed, so the damage is
small. There, the picker would start on 1-2-1-2-2-1 for those matches. If the manager re-imports a
1-3-2-3 CSV without switching it, D-117-14 refuses it loudly, so recovery fails loud rather than
silent. The deferred match-detail formation display would show the wrong value for those matches.

CONTEXT's D-117-14 note chose "clear on leaving 9" explicitly. This finding does not dispute that
decision. It notes a consequence nobody recorded: 117-05-SUMMARY's named residuals list only the two
D-117-14 check residuals, not this one.

**Fix:** Record it as a named residual in 117-05-SUMMARY or 117-CONTEXT, e.g. "a 9 → non-9 → 9
squad-size round trip erases stored formations; recovery is a re-import, which D-117-14 guards".
There is a non-lossy alternative if the display phase ever needs it. Leave the column alone and gate
on read: `MatchResponse.formation` returns null when the tournament's effective squad size is not
9. Then a corrected edit restores the original value. No code change is needed for this phase.

### IN-02: D-117-14 makes three translator cells unreachable from confirm, and the translator's table doesn't say so

**File:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:262-279` (interaction with `PositionLabelTranslator.java`'s class javadoc table and D-117-07 note)

**Issue:** `translate` has exactly one caller, `translatePositionMinutes`. That caller now runs only
after `rejectColumnsOfTheOtherFormation`. So for 9v9 with non-zero minutes:

- `CF → ST` under 1-2-1-2-2-1 never runs. CF is refused first. D-117-07's stated purpose for CF in
  that formation ("a stray CF never stores an off-vocabulary code") is now met by the 400, not the
  mapping.
- `CB` verbatim under 1-2-1-2-2-1 never runs.
- `CM → CM` and `ST → ST` under 1-3-2-3 never run.

Behavior is correct. The table still describes these cells as live mappings, and that misleads
whoever next edits the translator or the check. For example, someone might relax the check and
expect those cells to be tested end-to-end at confirm. `formationMatrix` dropped its 9v9
1-2-1-2-2-1 row for exactly this reason (see the comment at `CsvImportServiceTest.java:710-711`).

**Fix:** Add a single sentence to the translator's javadoc. For example: "Under 9v9, confirm
refuses the other formation's columns first (D-117-14), so the 1-2-1-2-2-1 CB/CF cells and the
1-3-2-3 CM/ST cells are reached only by the translator's own unit tests." Documentation only. Do
not add a test.

---

_Reviewed: 2026-10-07T18:32:18Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
