---
phase: 117-formation-aware-9v9-import
reviewed: 2026-10-07T00:00:00Z
depth: standard
files_reviewed: 16
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/match/Match.java
  - backend/src/main/java/com/futbold/match/MatchDto.java
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/resources/db/migration/V17__add_match_formation.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java
  - backend/src/test/resources/csvimport/test-game-9v9-1323.csv
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/types/import.ts
  - frontend/src/types/match.ts
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 117: Code Review Report

**Reviewed:** 2026-10-07
**Depth:** standard
**Files Reviewed:** 16
**Status:** issues_found

## Summary

I reviewed the diff since `aeebd840`: the formation-aware translator, the confirm-time formation
resolution and LM+RM merge, V17 and its IT, the `formation` field on `Match`/`MatchResponse`, and the
import dialog's Formation picker.

The implementation matches D-117-04 through D-117-13 as written. I traced these and found no defect:

- **Translator table:** each cell matches D-117-04, including CF→ST in every format and LB/RB kept
  verbatim under 1-3-2-3.
- **Merge carve-out:** only an LM+RM pair merges, and only once per code. LM,RM,CM / CM,LM / LM,CM
  all still return 400 because the check compares the *first* source label.
- **`resolveFormation` ordering:** `Set.of(...).contains(null)` would throw, but the
  `requested != null` guard runs first. All 400s fire before the first write.
- **Attach mode:** a request with no formation keeps the stored value (D-117-13).
- **V17:** NULL passes the CHECK, and the backfill uses the same `COALESCE(squad_size, 7) = 9`
  predicate as V16.
- **Frontend picker:** the value is derived at render. A pick is cleared when mode, tournament or
  match changes. A formation is sent only when the picker is visible. `queryKeys.matches.all` is
  invalidated on confirm, so the stored formation is fresh when the dialog reopens.

The one real concern is design-level and accident-class. The confirm path never cross-checks the
chosen formation against the CSV's own column set. So the forgotten-switch failure that D-117-01
rejected Option A for still happens silently in create mode.

Calibration: no untrusted external input is introduced. The `formation` value is operator input,
validated against a closed set in Java and by a DB CHECK. No security findings.

## Warnings

### WR-01: A formation that doesn't match the CSV is silently accepted, so a forgotten picker switch stores wrong roles

**File:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:184-222`, `:270-271` (and `frontend/src/features/import/ImportDialog.tsx:64-66`)

**Issue:** In create mode the picker always starts on `1-2-1-2-2-1` (D-117-11). If the manager
uploads a 1-3-2-3 SubTime export and forgets to switch the picker, confirm succeeds with no error and
stores 1-2-1-2-2-1 roles for every player. Using the committed fixture
`test-game-9v9-1323.csv` under the default formation:

- Theo's `LB`/`CB` becomes `LCB`/`CB`.
- Milo's `LM`/`RM` stays `LM`/`RM` instead of merging to `CM`.
- Silas's `LF`/`CF` becomes `LCM`/`ST` instead of `LW`/`ST`.

None of these collide, so there is no 400. `confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation`
(CsvImportServiceTest) asserts exactly this path succeeds. D-117-01 rejected Option A because "a
forgotten switch silently stores the wrong roles". The same accident is still open for every first
import, which is the common case.

The CSV already tells the two formations apart. The 1-2-1-2-2-1 export header
(`test-game-9v9.csv`) is `GK,LB,RB,LM,CM,RM,LF,RF,ST`. The 1-3-2-3 export header
(`test-game-9v9-1323.csv`) is `GK,LB,CB,RB,LM,RM,LF,CF,RF`. `CB`/`CF` appear only in 1-3-2-3, and
`CM`/`ST` appear only in 1-2-1-2-2-1. Confirm receives every label, including the zero-minute ones,
in `positionMinutes`, so the check needs no new input.

The reverse mistake (1-3-2-3 picked for a 1-2-1-2-2-1 export) is only partly caught. A player
carrying `CM` plus `LM`/`RM` gets a 400, but that message tells the operator to edit the CSV rather
than check the formation (see IN-02).

This changes a behavior that criterion 3's round-trip test pins, so it needs an operator decision
rather than a silent fix.

**Fix:** Add a fail-loud signature check in `confirm`, after `resolveFormation` and before the first
write. It only checks non-zero minutes, so a stray zero-minute column never trips it:

```java
// 9v9 only: the CSV's own column set identifies the formation it was exported in.
if (squadSize == 9) {
    Set<String> foreign = FORMATION_1_2_1_2_2_1.equals(formation)
        ? Set.of("CB", "CF")        // only a 1-3-2-3 export has these
        : Set.of("CM", "ST");       // only a 1-2-1-2-2-1 export has these
    req.players().stream()
        .flatMap(p -> p.positionMinutes().stream())
        .filter(pm -> pm.minutes() > 0 && foreign.contains(pm.position()))
        .findFirst()
        .ifPresent(pm -> { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "This CSV has a " + pm.position() + " column, which the " + formation
            + " formation doesn't use — check the Formation picker and re-import."); });
}
```

Then change the round-trip test to confirm the 1-3-2-3 fixture under 1-3-2-3 only, and assert a 400
under 1-2-1-2-2-1. The alternative is to accept the residual explicitly as a named decision in
117-CONTEXT.md. A cheaper frontend-only option is a preview-step warning when the parsed labels
contain `CF`/`CB` and the picker is on the default.

## Info

### IN-01: A stored formation goes stale when a tournament's squad size is edited away from 9

**File:** `backend/src/main/java/com/futbold/match/Match.java:56-58`; writer at `backend/src/main/java/com/futbold/tournament/TournamentService.java:74`

**Issue:** D-117-02 says every non-9v9 match keeps formation NULL. `TournamentService.update` can
change `squadSize` from 9 to 7 or 11 and leaves `matches.formation` as it is. `MatchResponse` then
reports `formation: "1-3-2-3"` on a 7v7 match until a re-import clears it
(`confirm_nonNineVNine_storesNoFormation` covers that clearing path). Nothing displays the formation
today (that display is deferred), so there is no visible effect yet. The future match-detail display
would show a wrong value unless it also gates on squad size.

**Fix:** When `squadSize` changes away from 9 in `TournamentService.update`, null out `formation` on
the tournament's matches (one `@Modifying` update query). Otherwise, document on
`MatchResponse.formation` that it is meaningful only when the tournament's squad size is 9.

### IN-02: The 1-3-2-3 collision message steers the operator to edit the CSV, not to check the formation

**File:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:211-217`

**Issue:** Under 1-3-2-3, a `CM` column alongside `LM`/`RM` almost always means the CSV is a
1-2-1-2-2-1 export and the wrong formation was picked (1-3-2-3 exports have no `CM` column).
The 400 tells the operator to "remove one column from the CSV and re-import". Following that advice
hand-edits the CSV into silently wrong data, and avoiding CSV edits is the stated goal of this phase.

**Fix:** When `formation` is non-null, append a hint such as
`" — or check that the Formation picker matches the game."`. If WR-01's signature check is adopted,
it catches this case first and makes this message unreachable for that cause.

---

_Reviewed: 2026-10-07_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
