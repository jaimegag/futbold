# Phase 116: Position Roles & Format-Aware Translation - Pattern Map

**Mapped:** 2026-10-06
**Files analyzed:** 12
**Analogs found:** 12 / 12 (all analogs are git-tracked source)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql` (new) | migration | batch | `V14__rename_wing_back_to_winger_positions.sql` (+ `V7__rename_lw_rw_positions.sql`, `V13__...`) | exact (shape) |
| `backend/src/test/java/com/futbold/match/V16PositionRewriteMigrationIT.java` (new; home package planner's call) | test | batch | `backend/src/test/java/com/futbold/tournament/V13BackfillMigrationIT.java` | exact |
| `backend/src/main/java/com/futbold/player/Position.java` | model (enum) | n/a | itself | exact |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | test (drift guard) | n/a | itself | exact |
| `frontend/src/types/player.ts` (`POSITIONS`) | config | n/a | itself | exact |
| `frontend/src/types/position.test.ts` | test (drift guard) | n/a | itself | exact |
| `frontend/src/features/roster/PositionBadge.tsx` (`POSITION_GROUP`) | component | n/a | itself | exact |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` (`PITCH`) + `.test.tsx` | component | transform | itself | exact |
| `backend/.../csvimport/CsvImportService.java` | service | request-response | itself (`POSITION_CODE_TRANSLATION`, parse loop, confirm write loop) | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | test | request-response | itself | exact |
| `.planning/milestones/v5.1-phases/96-.../96-CONTEXT.md` | doc | n/a | D-99-09 supersede-pointer precedent | role |
| `CLAUDE.md` (V16 -> V17 next; seven ITs -> eight) | doc | n/a | existing Database / ITs bullets | exact |

Frontend ImportDialog: no change expected (D-116-03). Error text from D-116-05 renders via the existing `confirmMutation.isError` inline `<p className="text-sm text-destructive">`.

## Pattern Assignments

### V16 migration (migration, batch)

**Analog:** `V14__rename_wing_back_to_winger_positions.sql` (plain UPDATE per table/code):
```sql
UPDATE player_match_position_minutes SET position = 'LW' WHERE position = 'LWB';
```
V13 is one line: `ALTER TABLE tournaments ADD COLUMN squad_size INTEGER; UPDATE tournaments SET squad_size = 7;`
V14 header comment style: cites the D-xx, states what real data was verified. Copy it (cite D-116-04 pre-check result, D-116-07/08).

**Adaptation (new, no analog for the join):** UPDATE ... FROM scoped by tournament format. Only `player_match_position_minutes` (NOT `player_positions`; Preferred untouched). Join path: `player_match_position_minutes.stat_id -> player_match_stats.id`, `.match_id -> matches.id`, `.tournament_id -> tournaments.id`. Sketch (planner verifies columns):
```sql
UPDATE player_match_position_minutes pmp SET position = CASE pmp.position
    WHEN 'LB' THEN 'LCB' WHEN 'RB' THEN 'RCB' ELSE pmp.position END
FROM player_match_stats s JOIN matches m ON m.id = s.match_id JOIN tournaments t ON t.id = m.tournament_id
WHERE s.id = pmp.stat_id AND COALESCE(t.squad_size, 7) IN (7, 9) AND pmp.position IN ('LB','RB');
-- second statement: CM -> CDM where COALESCE(t.squad_size,7) = 9
```
PK `(stat_id, position)` (V1:64-69): collisions fail loudly. GATE: do not write until operator pre-check (D-116-04) returns zero; make it an explicit checkpoint task.

### V16 migration IT (test, batch)

**Analog:** `V13BackfillMigrationIT.java` (whole file). Copy:
- `@Testcontainers`, `@Container static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16").withDatabaseName(...).withUsername("futbold").withPassword("futbold")`; no `@SpringBootTest`.
- Raw Flyway pinned: `Flyway.configure().dataSource(url,user,pw).locations("classpath:db/migration").target(MigrationVersion.fromVersion("15")).load(); flyway.migrate()` and assert `targetSchemaVersion == "15"`.
- Seed through `DriverManager.getConnection` + `Statement.execute` text blocks (V13 seeds only `tournaments`; V16 needs tournaments(squad_size 7/9/11), matches, players, player_match_stats, player_match_position_minutes, player_positions rows; take column lists from `V1__create_schema.sql`, `V13`, `V15`).
- Second Flyway with `.target(MigrationVersion.LATEST)`, `migrate()`, assert via `ResultSet`.
Assert: 7v7 LB/RB -> LCB/RCB, CM unchanged; 9v9 LB/RB/CM -> LCB/RCB/CDM; 11v11 untouched (exclusion row); `player_positions` untouched. Update CLAUDE.md "seven ITs" list to eight in the same plan. Note: the "latest" target means this IT must tolerate later migrations (V13 IT does).

### Vocabulary + drift guards (lockstep, D-116-11)

New order: `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, ST, RW`. Four lists, all must change together:
- `Position.java:9`: `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` -> swap RW/ST. Header comment (lines 3-7, "back line banded into one row") gets the forward-line banding sentence.
- `PositionTest.java:18` `EXPECTED = List.of("GK", ... "LW", "RW", "ST")`, compared via `Arrays.stream(Position.values()).map(Enum::name).toList()`.
- `frontend/src/types/player.ts:5` `POSITIONS = [...] as const` + comment lines 1-4.
- `frontend/src/types/position.test.ts:6` `EXPECTED` (also checks `POSITION_GROUP` has every code and `[...POSITIONS]` equals EXPECTED).
Ordinal consumers: PlayerViewService `.sorted()` (no ordinal persisted, D-99-02, presentation-only).

### `PositionBadge.tsx` (POSITION_GROUP, lines 4-9)

Current: `CDM: 'mid', CM: 'mid', CAM: 'mid', LW: 'mid', RW: 'mid', LCM..., ST: 'fwd'`. Change: move `LW`, `RW` to `'fwd'` (red). Single map; stats matrix imports it. Record type is `Record<string,'gk'|'def'|'mid'|'fwd'>`.

### `PositionBreakdownTable.tsx` PITCH (lines 12-29)

`const PITCH: Record<Position, readonly [number, number]>` typed to the union (build fails on drift). Change `LW: [16, 24]` -> `[16, 18]`, `RW: [84, 24]` -> `[84, 18]`; `ST: [50, 14]` stays. Test file: line ~162 asserts `['Player','GK','RW','ST']` for `{ST:90,RW:10,GK:1}` (the D-99-07 "flip pair"); under new order ST precedes RW so expected becomes `GK, ST, RW` (re-fixture, update comment). Also check Test F (`CB, CM, ST` group colours; ~line 170) and `StatsTab.test.tsx` for LW/RW group or order assertions. Matrix `COLUMN_RANK` derives from `POSITIONS` (D-99-06), nothing to edit.

### `CsvImportService.java` (service, request-response)

**Current (to remove from parse):** lines 26-29:
```java
private static final Map<String, String> POSITION_CODE_TRANSLATION = Map.of("LF", "LCM", "RF", "RCM");
```
and parse loop ~159-163:
```java
for (CsvParser.PositionMinuteRaw pm : rawPosMins) {
    String translated = POSITION_CODE_TRANSLATION.getOrDefault(pm.position(), pm.position());
    posMins.add(new CsvImportDto.PositionMinute(translated, pm.minutes()));
}
```
-> parse passes `pm.position()` verbatim.

**Confirm write site (~lines 240-250):** `for (CsvImportDto.PositionMinute pm : p.positionMinutes()) { if (pm.minutes()==0) continue; ... .position(pm.position()) ...}`. Translate here with `match.getTournament().getSquadSize()` (in scope: create mode builds `match` from `tournamentRepository.findById(req.tournamentId())` ~line 200; attach mode `matchRepository.findById`; both end up as `match`/`finalMatch`, so one code path). Squad size is `Integer` (nullable; `Tournament.java:37`) -> null treated as 7 (D-116-07).

Function shape (planner's call): `translate(String label, int squadSize)`: LF->LCM, RF->RCM all formats; LB->LCB, RB->RCB when size 7 or 9; CM->CDM when size 9; else verbatim. Exactly these entries.

**Collision (D-116-05):** after translating a player's list, detect duplicate target codes (e.g. LB + LCB) and throw, matching the existing error style:
```java
throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "...");
```
Message per UI-SPEC: `Position labels {A} and {B} both map to {X} for {player} in a {N}v{N} match — remove one column from the CSV and re-import.` Beware of ordering: the exception occurs after match creation/wipe in the current flow; the method is `@Transactional` (imports `org.springframework.transaction.annotation.Transactional`), so the 400 rolls back. Verify `confirm` carries `@Transactional`.

### `CsvImportServiceTest.java`

Existing parse-level tests (header comment at :27 cites D-96-03) assert translated codes out of parse: `parse_translatesLfPositionCodeToLcm` (:79), `...RfToRcm` (:90), `parse_translatedRowNeverCarriesTheSourceCodesLfOrRf` (:111), `parse_9v9Fixture_translatesLfAndRfToLcmAndRcmWithExactMinutes` (:167), `parse_9v9Fixture_noMappingCarriesTheSourceCodesLfOrRf` (:197). These flip: parse now returns LF/RF verbatim; move translation assertions to confirm-level tests (mocks for the repositories; same CSV helper, header `Name,  Play Time (mins), GK,LB,RB,LM,CM,RM,LF,RF,ST, Bench` at :60). Keep `leavesLmAndRmUnchanged` and unmapped pass-through. Add: 7v7/9v9/11v11 matrix, null squad size = 7, collision 400, attach vs create parity.

### Docs

- D-96-03 pointer: append one line `SUPERSEDED by Phase 116 (D-116-01)` to D-96-03 in `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md`, original text intact (D-99-09 precedent: grep 99-CONTEXT/96-CONTEXT for "SUPERSEDED" to copy exact phrasing).
- CLAUDE.md: "V16 is the next migration" -> V17; IT list gains the V16 IT (seven -> eight); the 12-table/V-list sentence.

## Shared Patterns

- Errors: `ResponseStatusException` from service -> `GlobalExceptionHandler` JSON (CLAUDE.md canonical CRUD). No new exception types.
- Lockstep rule (D-99-01): vocabulary edits change all four lists in one plan.
- Migration style: header comment citing decision + verified-against-real-data note (V14).
- Frontend gate: `cd frontend && npm run lint && npm run test && npm run build`; backend `mvn -B verify` (Docker) for the new IT.
- Real-browser verification on `futbold_demo` via one-shot `SPRING_DATASOURCE_URL` prefix (D-99-10).

## No Analog Found

| File | Reason |
|---|---|
| V16 join-scoped `UPDATE ... FROM` | Prior renames (V7/V14) are unconditional single-table; join to tournament format is new. |
| Confirm-time collision detection (D-116-05) | No existing duplicate-label check in `CsvImportService`. |

## Metadata

**Analog search scope:** `backend/src/main`, `backend/src/test`, `frontend/src/types`, `frontend/src/features/{roster,stats,import}`
**Pattern extraction date:** 2026-10-06
