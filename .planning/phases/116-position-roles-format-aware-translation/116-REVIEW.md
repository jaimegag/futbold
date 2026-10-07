---
phase: 116-position-roles-format-aware-translation
reviewed: 2026-10-07T02:01:16Z
depth: standard
files_reviewed: 15
files_reviewed_list:
  - CLAUDE.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
  - scripts/seed-demo.sql
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: issues_found
---

# Phase 116: Code Review Report

**Reviewed:** 2026-10-07T02:01:16Z
**Depth:** standard
**Files Reviewed:** 15
**Status:** issues_found

## Summary

I reviewed the diff from `015634a5^` to HEAD across all 15 files. The core mechanics hold up when
traced:

- **`PositionLabelTranslator.translate`** matches the D-116-02 table cell for cell. It is
  idempotent (`translate(translate(x)) == translate(x)` for every mapped label), so a confirm
  payload that was already translated, such as an import parsed on the old backend and confirmed
  on the new one during a deploy, comes out the same.
- **V16 and the translator agree on scope.** V16 uses `COALESCE(squad_size, 7) IN (7, 9)` and
  `= 9`; the translator uses `effectiveSquadSize` with `squadSize == 7 || == 9`. V16's two
  UPDATEs cannot chain, because CDM, LCB and RCB are never sources. The join through
  `player_match_stats.id`, the primary key, gives exactly one FROM row per target row.
- **A D-116-05 collision rolls everything back.** `ResponseStatusException` is a
  `RuntimeException`, and `confirm` is `@Transactional` and called through the Spring proxy
  (`CsvImportController:27`). A 400 thrown after attach mode's `deleteByMatchIdAndSource` /
  `deleteByMatchId` therefore rolls those deletes back. The message reaches the manager through
  `handleResponse` → `ApiError.message` → `ImportDialog.tsx:390/422`.
- **`seed-demo.sql` checks out mechanically:**
  - no duplicate `(stat_id, position)`;
  - every stat's position minutes still sum exactly to `minutes_played`;
  - LB, RB and CM are absent from the position-minutes block;
  - tournament 1 has 11 distinct codes and tournament 2 has 9;
  - the documented properties hold: Jasper is CAM 155 > CDM 76 > RM 39, Silas tops at CAM
    (129), Otto tops at RM (90).
- **Nothing else needs a change.** No other surface reads LW/RW group membership or the forward
  order outside `POSITION_GROUP`/`POSITIONS`. `Position` is never persisted by ordinal. No match
  can be moved between tournaments.
- **The changed tests pass:** `CsvImportServiceTest`, `PositionLabelTranslatorTest`,
  `PositionTest`, `PositionBreakdownTable.test.tsx` and `position.test.ts`, 23 frontend tests in
  total.

The one real gap: once an import lands, its stored codes never follow a later squad-size change,
and `squad_size` is both editable and defaulted to 9 on new tournaments. The Info items are
doc and comment drift plus test-file tidiness.

## Warnings

### WR-01: Position codes are frozen to whatever `squad_size` held at import time, and `squad_size` is editable and defaults to 9

**Files:**
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:251`
- `backend/src/main/java/com/futbold/tournament/TournamentService.java:74`
- `frontend/src/features/tournament/TournamentForm.tsx:60` (`squadSize: 9` default for a new tournament)

**Issue:** Before this phase, `squad_size` did not affect stored match data. Now it decides what
gets written: `confirm` translates CM→CDM and LB/RB→LCB/RCB from
`match.getTournament().getSquadSize()` at write time, and nothing re-translates afterwards. This
can happen by accident:

1. The manager creates a 7v7 tournament in a hurry and leaves the form's default of `9`.
2. Every SubTime import into it writes `CDM` for each `CM` minute. No preview shows positions
   (D-116-03), so nothing surfaces it.
3. The manager later corrects the squad size to 7 via `TournamentService.update`, which accepts
   it silently. The stored history keeps the 9v9 role map, and new imports into the same
   tournament now write `CM`. The stats matrix and pitch then show one role split across CM and
   CDM.

The reverse correction (9 → 7, or 7 → 9 after real 9v9 imports) leaves stale codes the same way.
Re-importing every match in attach mode is the only repair, and that needs the original CSVs.
MANUAL rows cannot be repaired that way at all.

This is an accident path (a default left in place), not owner sabotage. D-116-06 decided "format
comes from `tournaments.squad_size`" but did not consider squad size changing after data exists.

**Fix:** Pick the smallest option, or record this as a named residual. Either:

- Refuse the squad-size change once the tournament has position-minute history, so the
  correction is a deliberate, informed act:

  ```java
  // TournamentService.update, before setSquadSize
  Integer newSize = validateSquadSize(req.squadSize());
  if (!Objects.equals(PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize()), newSize)
          && posMinRepository.existsByStatMatchTournamentId(id)) {   // new derived query
      throw new ResponseStatusException(HttpStatus.CONFLICT,
          "This tournament already has imported position minutes recorded for a "
          + tournament.getSquadSize() + "v" + tournament.getSquadSize()
          + " format. Changing the squad size will not re-translate them; re-import its matches after changing it.");
  }
  ```

  (`PositionLabelTranslator` is package-private in `csvimport`, so either widen it or inline
  the `?? 7` there.)
- Or show the target tournament's format (for example "9v9") on the import confirm step, so a
  wrong default is visible before any write.

## Info

### IN-01: CLAUDE.md still describes the IT container count as seven in present tense

**File:** `CLAUDE.md:139`

**Issue:** The phase updated the IT count to eight at lines 73 and 83. Line 139 still reads
"**Container startup under seven containers is genuinely flaky**", which is present-tense
operational guidance. The other "seven" mentions (lines 132, 148, 154) are dated historical
measurements and are fine as written. Out of scope but same drift: `scripts/__tests__/README.md:204`
("the seven Testcontainers").

**Fix:** Change line 139 to "under the full IT set's containers" (count-free), or to "eight". Keep
the dated measurements as they are.

### IN-02: CsvImportServiceTest import block is out of order and mixes fully qualified names with the new static imports

**File:** `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:10-14, 380-388, 421`

**Issue:**
- The new `com.futbold.*` imports (lines 10-14) are appended after the existing block instead
  of merged into it.
- `org.junit.jupiter.params.provider.Arguments` is spelled out fully qualified five times
  (380-388).
- `org.mockito.Mockito.times` is fully qualified at 421, although the same change added static
  imports for `atLeastOnce`, `never` and `verify`.
- `confirm_createMode_sameParsedPayloadFollowsTheChosenTournament` (around 420-426) re-implements
  the captor-to-map logic that `savedPositionMinutesByPlayerId` already provides.

**Fix:** Import `Arguments` and statically import `times`, then sort the import block. Optionally,
add an index-aware variant of the capture helper.

### IN-03: The PITCH comment still claims the coordinates are "copied verbatim" from the sketch reference

**File:** `frontend/src/features/stats/PositionBreakdownTable.tsx:8-12`

**Issue:** The comment says the 16-code coordinates are "copied verbatim from
.claude/skills/sketch-findings-futbold/references/stats-position-view.md". Its new sentence then
records that LW/RW moved to y 18. The reference itself (gitignored, local) still lists the
pre-V14 `LWB:[12,60], RWB:[88,60]` and has no LW/RW entries, so "verbatim" was already untrue
and is now contradicted inside the same comment.

**Fix:** Change it to "originally derived from …; diverges since V14 (LWB/RWB → LW/RW) and
D-116-10 (LW/RW at y 18)". Alternatively, refresh the skill reference.

### IN-04: The V16 collision pre-check measured prod Cloud SQL only

**File:** `backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql:4-19`

**Issue:** D-116-04's `collisions=0` was measured against prod Cloud SQL. The manual-only Railway
database and the local dev database were not measured. A stat there that holds both `LB` and
`LCB`, or both `CM` and `CDM` in 9v9, makes V16 fail with a PK violation, and the backend will not
start on that platform. This is the designed fail-loud behaviour, not a defect. It is recorded so
a Railway or dev boot failure on V16 is recognised immediately instead of being mistaken for an
infrastructure fault.

**Fix:** None required. Optionally, run the same read-only pre-check query against the Railway
database before its next manual deploy.

---

_Reviewed: 2026-10-07T02:01:16Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
