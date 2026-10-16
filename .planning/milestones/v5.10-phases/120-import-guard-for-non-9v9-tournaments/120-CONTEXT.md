# Phase 120: Import Guard for Non-9v9 Tournaments - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning

<domain>
## Phase Boundary

At SubTime import confirm, refuse with a 400, before any write, a CSV from a 9v9 game confirmed into a
**7v7** tournament, so its roles are never silently translated with the 7v7 map (the 2026-10-10
Princeton incident). A real 7v7 export imports exactly as before. One backend check beside
`rejectColumnsOfTheOtherFormation` plus its unit tests. No frontend change, no schema change.

**Scope narrowed in discussion:** 11v11 tournaments are **not** guarded (D-120-03). IMPT-19 and ROADMAP
Phase 120 success criterion 1 were reworded to 7v7 in the same commit as this file.

**How this differs from Phase 117's check:** the format is never asked in the import dialog. It comes
from the chosen tournament's `squad_size`. The Formation picker exists only for 9v9 tournaments, and
Phase 117's `rejectColumnsOfTheOtherFormation` already checks the CSV against it. This phase checks the
CSV against the **tournament choice** where no picker exists. It does not second-guess any dialog input,
and the 9v9 path is untouched.

</domain>

<decisions>
## Implementation Decisions

### 9v9 signature
- **D-120-01:** The 9v9 signature is **non-zero minutes in the LF or RF column** for any player in the
  confirm request. Zero-minute entries are skipped, as `rejectColumnsOfTheOtherFormation` and
  `translatePositionMinutes` already skip them. Evidence from real exports (position-column headers):
  - 7v7 (`local/GreenAsphalt.csv`, 2026-06-13, the only real 7v7 export; tracked anonymised copy
    `backend/src/test/resources/csvimport/test-game.csv`): `GK,LB,RB,LM,CM,RM,ST`. No LF/RF.
  - 9v9 1-2-1-2-2-1 (`local/Away-SAT-MUSC-Blue-20260919.csv`; tracked `test-game-9v9.csv`):
    `GK,LB,RB,LM,CM,RM,LF,RF,ST`.
  - 9v9 1-3-2-3 (`local/EDPFallCup2026-PrincetonSAPSAMonmouthWhite.csv`, the incident; tracked
    `test-game-9v9-1323.csv`): `GK,LB,CB,RB,LM,RM,LF,CF,RF`.
  - 5v5 futsal (`backend/uploads/Game1769265579865.csv`, Jan 2026): `GK,CB,LM,RM,ST`.
- **D-120-02:** Rejected alternatives, recorded so they are not re-proposed:
  - **CB**: the 5v5 export carries it, so it would refuse a genuine small-sided game.
  - **CB and CF** (the source todo's suggestion): misses 1-2-1-2-2-1, which has neither column.
  - **Nine columns used / nine `isStarter`**: a skipped or guest-mapped player drops their columns out
    of the request, so the count can read 8 and let the CSV through.

  The 7v7 `LF→LCM`/`RF→RCM` rule in `PositionLabelTranslator` is D-96-04, carried forward by Phase 116.
  It is not evidence that a real 7v7 export carries LF/RF.

### Which tournaments are guarded
- **D-120-03:** The guard fires only when the **effective squad size is 7**. 9v9 is untouched (Phase
  117's check owns it). **11v11 is deliberately unguarded**: no 11v11 export or history exists, and a
  real 11v11 export may well carry LF/RF columns, so the rule could refuse a genuine game. Revisit when
  a real 11v11 export shows its columns (see Deferred).
- **D-120-04:** Read the size through `PositionLabelTranslator.effectiveSquadSize`, which `confirm`
  already calls. A NULL `squad_size` is a non-case: `TournamentService.validateSquadSize` returns 400
  "Squad size is required" and accepts only 7/9/11, V13 backfilled every row to 7, and V16 recorded
  `null_squad_size=0`. NULL could only come from hand-written SQL, and it then counts as 7 with no
  extra code. No dedicated test for NULL.

### Placement
- **D-120-05:** Run in `confirm` immediately beside `rejectColumnsOfTheOtherFormation`, after the
  format and formation are resolved and before the first `matchRepository.save`, so create and attach
  mode alike leave nothing written (SC2). Whether it is a new private method or a 7v7 branch folded
  into the existing one is planner's call, under the CLAUDE.md calibration (one check, smallest shape).

### Refusal message
- **D-120-06:** Mirror Phase 117's message shape (the evidence, the mismatch, then the fix), naming the
  first offending column found:

  `This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again.`

  The format is derived from the squad size (`squadSize + "v" + squadSize`), not hard-coded. HTTP 400
  via `ResponseStatusException`, the same as every other confirm refusal.

### Tests
- **D-120-07:** Unit tests in `CsvImportServiceTest` (Mockito, the pattern Phase 117 used), covering:
  - The Princeton 1-3-2-3 columns into a 7v7 tournament: refused with the message, and nothing saved.
    Assert `never()` on the match, stat and position-minute saves, in **create and attach** mode.
  - A 1-2-1-2-2-1 export into 7v7: refused.
  - **IMPT-20 pin:** the real 7v7 column set `GK,LB,RB,LM,CM,RM,ST`, with minutes in every column,
    into a 7v7 tournament: imports with the existing translation, not refused.
  - LF with **zero** minutes into 7v7: not refused.

  Not required: an 11v11 or 9v9 regression case beyond what exists. Phase 117's tests already cover the
  9v9 path. `mvn -B verify` is the gate (SC4).

### Claude's Discretion
- Method naming and whether to share the column-loop shape with `rejectColumnsOfTheOtherFormation`.
- Test fixture construction: inline `MappedPlayerDto`s, as the existing confirm tests do, vs parsing
  the tracked CSV fixtures. Inline is fine as long as the IMPT-20 test's column set is the real 7v7
  header above.
- Javadoc and comments citing D-120-xx, matching the D-117-xx comment density around the existing check.

### Folded Todos
- **Refuse a 9v9 CSV imported into a non-9v9 tournament**
  (`.planning/todos/pending/2026-10-12-refuse-a-9v9-csv-imported-into-a-non-9v9-tournament.md`,
  `resolves_phase: 120`). This is the phase's origin. Its suggested signature was replaced by
  D-120-01, and its "non-9v9" scope was narrowed to 7v7 by D-120-03.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/REQUIREMENTS.md`: IMPT-19 (reworded to 7v7 here), IMPT-20
- `.planning/ROADMAP.md`: Phase 120 goal and success criteria
- `.planning/todos/pending/2026-10-12-refuse-a-9v9-csv-imported-into-a-non-9v9-tournament.md`: incident record
- `CLAUDE.md` § "Calibration": one check plus a unit test, no hardening rounds

### Code
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java`: `rejectColumnsOfTheOtherFormation`,
  `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS`, `resolveFormation`, `confirm` (step 2, before the first write)
- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java`: `effectiveSquadSize`,
  the D-117-04 translation table
- `backend/src/main/java/com/futbold/tournament/TournamentService.java`: `validateSquadSize` (why NULL is a non-case)
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java`: the Phase 117 confirm tests to mirror

### Prior decisions
- `.planning/milestones/v5.9-phases/116-position-roles-format-aware-translation/116-CONTEXT.md`:
  D-116-01/06/07 (format from the tournament; NULL counts as 7)
- `.planning/milestones/v5.9-phases/117-formation-aware-9v9-import/117-CONTEXT.md`: D-117-12/13/14
  (formation resolution, the formation-signature refusal this check sits beside)

### Evidence (CSV exports)
- Tracked: `backend/src/test/resources/csvimport/test-game.csv` (7v7), `test-game-9v9.csv`
  (1-2-1-2-2-1), `test-game-9v9-1323.csv` (1-3-2-3)
- Local only, gitignored (absent in a clean checkout): `local/GreenAsphalt.csv`,
  `local/EDPFallCup2026-PrincetonSAPSAMonmouthWhite.csv`, `local/Away-SAT-MUSC-Blue-20260919.csv`,
  `backend/uploads/Game1769265579865.csv`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `rejectColumnsOfTheOtherFormation`: the exact loop shape needed (players × positionMinutes, skip zero
  minutes, throw a 400 on the first foreign label).
- `PositionLabelTranslator.effectiveSquadSize`: already applied to `squadSize` in `confirm`.

### Established Patterns
- Every confirm refusal is a `ResponseStatusException(BAD_REQUEST, …)` thrown before the first save.
  `confirm` is `@Transactional`, but the convention is to refuse before writing anyway.
- Decision IDs are cited in Javadoc (`D-117-14`, …). New code cites `D-120-xx`.

### Integration Points
- `CsvImportService.confirm`, the line after `rejectColumnsOfTheOtherFormation(req.players(), squadSize, formation);`.
- Frontend: none. The import dialog already shows a confirm 400's message.

</code_context>

<specifics>
## Specific Ideas

- The reference case is the 2026-10-10 Princeton 1-3-2-3 export: Archie LF 26 min, Finn RF 23, and others.
  It would have been refused on LF.
- The operator's preference applies: a false reject beats silently storing wrong roles.

</specifics>

<deferred>
## Deferred Ideas

- **Guard 11v11 tournaments against 9v9 CSVs.** Needs a real 11v11 SubTime export to choose a signature
  that a genuine 11v11 game never trips. Not a backlog item yet; revisit when the first 11v11 tournament is set up.
- **Phase 122 doc impact:** DOC-27's "refusals" paragraph should describe this guard as **7v7-only**.

### Reviewed Todos (not folded)
- **gsd-core defect 2 (milestone_name read path)**
  (`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`): a tooling
  monitor that matched on keywords only, unrelated to the import guard.

</deferred>

---

*Phase: 120-import-guard-for-non-9v9-tournaments*
*Context gathered: 2026-10-14*
