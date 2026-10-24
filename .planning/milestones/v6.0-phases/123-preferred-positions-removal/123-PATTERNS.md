# Phase 123: Preferred Positions Removal - Pattern Map

**Mapped:** 2026-10-17
**Files analyzed:** ~30 (1 new, rest modified/pruned)
**Analogs found:** 1 new file with analog / 1. All analogs are git-tracked source.

This is a REMOVAL phase. The value is the grep-verified inventory below. No RESEARCH.md exists.

## File Classification

| File | Role | Data Flow | Action | Analog |
|---|---|---|---|---|
| `backend/src/main/resources/db/migration/V18__drop_player_positions.sql` | migration | batch/DDL | NEW | `V17__add_match_formation.sql` (header-comment style), `V9__add_import_log.sql` (single-DDL style) |
| `backend/.../player/Player.java` | model | CRUD | remove field | self |
| `backend/.../player/PlayerDto.java` | DTO | request-response | remove field x3 | self |
| `backend/.../player/PlayerService.java` | service | CRUD | remove mapping | self |
| `backend/.../playerview/PlayerViewDto.java`, `PlayerViewService.java` | DTO/service | request-response | remove field | self |
| frontend roster/player-view/types files | component/type | CRUD | remove | self |
| scripts + CLAUDE.md | test/config/doc | batch | prune | self |

## A. Preferred-position consumers (CHANGE these) - file:line

### Backend main
- `backend/src/main/java/com/futbold/player/Player.java:24-29` - `@ElementCollection` + `@CollectionTable(name = "player_positions", ...)` + `Set<Position> positions = new HashSet<>()` (with `@Builder.Default`). Delete the field and now-unused imports (`Set`, `HashSet`, `Position`, `ElementCollection`, `CollectionTable`, `Enumerated`, `FetchType`, `JoinColumn` as applicable).
- `.../player/PlayerDto.java:14` `List<String> positions` in `PlayerResponse`; `:30-32` `@NotEmpty` + `@Size(max=10)` `Set<String> positions` in `CreatePlayerRequest`; `:45-46` same in `UpdatePlayerRequest`. After removal `Set`/`List`/`NotEmpty` imports may go unused. Remove the "At least one position is required" validation (otherwise create 400s).
- `.../player/PlayerService.java:43` (`.positions(parsePositions(req.positions()))` in `create`), `:58` (`player.setPositions(...)` in `update`), `:120-130` (`parsePositions` helper), `:133-139` (`toResponse`, builds `positionStrings`; the `PlayerResponse` ctor call becomes `(id, name, jerseyNumber, photoUrl, active)`). Check whether `Position` import is still needed (not after removal).
- `.../playerview/PlayerViewDto.java:7` - `PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl, List<String> positions)` -> drop last component.
- `.../playerview/PlayerViewService.java:90` and `:140` - `player.getPositions().stream().sorted().map(Enum::name)...` argument to `new PlayerViewDto.PlayerInfo(...)` (two sites: stats response ~line 88-90 and the second at ~138-140). Drop the arg; `Collectors` import stays (used above at ~85).
- Jackson: no `FAIL_ON_UNKNOWN_PROPERTIES` change needed; Spring Boot default ignores unknown fields (discretion item).

### Backend tests
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java:135-143` - the whole "position order" test (`CreatePlayerRequest("Position Order Player", 21, Set.of("ST","GK","CDM","LB"))`, asserts `.positions()` order). Delete the test; every other `new PlayerDto.CreatePlayerRequest(...)`/`UpdatePlayerRequest(...)` call in this file needs the third arg removed (grep `CreatePlayerRequest\|UpdatePlayerRequest`).
- `.../player/PlayerBuilderDefaultsTest.java:13,34-38,62-63` - asserts `Player.positions` default empty/non-null and `Player.builder().positions(Set.of(Position.GK))`. Remove those assertions (keep `active` default ones; if the class only guarded positions+active, trim to active).
- `.../stats/AggregateStatsControllerIT.java:127,134` - `.positions(Set.of())` on Player builders; delete both lines.
- `.../stats/V16PositionRewriteMigrationIT.java:97,135` - inserts/reads `player_positions` while migrated to target version 15/16 (`.target(MigrationVersion.fromVersion("16"))`, line 107). **Stays valid** (Flyway stops before V18); do NOT edit. V13/V17 ITs do not reference `player_positions`.
- `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`: no `positions` hit in grep (verify `PlayerInfo` ctor usage compiles via `mvn -B verify`).

### Frontend
- `frontend/src/types/player.ts:14` (`Player`), `:22` (`CreatePlayerDto`), `:28` (`UpdatePlayerDto`) - `positions: string[]`. Keep `POSITIONS`/`Position` (line 7-8).
- `frontend/src/api/playerView.ts:85` - `positions: string[]` in the player-view player-info type.
- `frontend/src/features/roster/PlayerForm.tsx`: `:14` PositionBadge import, `:16` `POSITIONS` import (becomes unused), `:25` Zod `positions: z.array(z.string()).min(1, ...)`, `:45` defaultValues `positions: []`, `:54` reset from `editingPlayer.positions`, `:57` reset `positions: []`, `:143-~165` the `FormField name="positions"` block ("Main positions" label `:146`, `POSITIONS.map` `:148`, `<PositionBadge selected>` `:158`). Remove the whole FormField and the `positions` submit payload. CLAUDE.md "Position badges must pass selected" rule is then moot for the form.
- `frontend/src/features/roster/columns.tsx:5` import; `:66-75` column `{ accessorKey: 'positions', header: 'Preferred Positions', ... }`. Delete column; `actualRole` column (`id: 'actualRole'`, header "Actual Positions", line ~76) stays.
- `frontend/src/features/roster/PlayerTable.tsx:14` import; `:160-179` mobile block: guard `(player.positions.length > 0 || (roles && roles.length > 0))`, the `Pref` row (`:164-176`, label span at `:166-168`). Keep the `Actual` row and relabel/guard only on `roles`; D-08 says keep the `Actual` label. Update the IN-02 comment (`:160-161`).
- `frontend/src/features/player-view/StatsTab.tsx:2` import; `:30-37` the `<div>` with `<h3>Preferred Positions</h3>` + badges. Delete outright (D-07).
- Tests/fixtures setting `positions`:
  - `features/roster/PlayerTable.test.tsx:11` (`makePlayer` default `positions: []`), `:225-250` (test "renders Preferred (PositionBadge) and Actual (ActualRoleBadge) chips" + two more with `positions: ['GK'|'CM']` at `:240,:250` - rewrite to assert absence of "Preferred"/`Pref`).
  - `features/roster/GetLinkDialog.test.tsx:51,556,715,830` (`positions: []` in `Player` literals).
  - `features/cards/CardsPage.test.tsx:30`.
  - `features/player-detail/PlayerDetailPage.test.tsx:77` (`positions: ['ST']`), `PlayerPitchView.test.tsx:35`, `PlayerTradingCard.test.tsx:78,458` (player-info `positions: []`).
  - `features/tournament/TournamentDetailPage.test.tsx:121`, `TournamentPage.test.tsx:80` (`positions: ['ST']`).
  - `features/player-view/StatsTab.test.tsx:7,22,36,54` + tests at `:18` ("renders a Preferred Positions heading...") and `:50` ("renders Preferred Positions section without crashing...") - replace with absence assertions (no "Preferred Positions"); `MatchHistoryTab.test.tsx:5`.
  - Note: some of these literals feed API types that tsc checks (excess-property); `npm run build` is the reliable catch.
- Frontend gate (CLAUDE.md): `cd frontend && npm run lint && npm run test && npm run build`; vitest may flake under parallelism, use `--no-file-parallelism`.

## B. UNRELATED `positions` uses - DO NOT change
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` (`:231`, `:381` comments; actual-position tiers) and `cardBadges.ts`, `usePlayerStatsFilter.ts:17-18` ("Select a ... to see positions." strings, asserted in `PlayerDetailPage.test.tsx:452,533,667,694`, `PlayerPitchView.test.tsx:105,109`, `StatsTab.test.tsx:67,73`).
- `backend/.../csvimport/CsvImportService.java:56`, `CsvParser` / `CsvParserTest.java:36-37` (`result.positions()` = CSV columns), SubTime import.
- Actual-position/minutes code: `features/roster/actualRole.ts`, `ActualRoleBadge.tsx`, `features/player-view/PositionBars.tsx`, `features/stats/PositionBreakdownTable.tsx`, `features/match/PlayerStatsTable.tsx:6,332`, `player_match_position_minutes` and `Position` enum in backend.
- `POSITIONS` vocabulary (`types/player.ts:7`) and drift guards (`types/position.test.ts` - note line 2/9-12 imports `POSITION_GROUP` from `PositionBadge`; backend `Position.java` drift guard).
- Historical migrations V1, V7, V14, V16 (comment line 27), V17 (comment line 12) - never edit.

## C. PositionBadge consumers (decision input)
`frontend/src/features/roster/PositionBadge.tsx` exports `POSITION_GROUP` (lines 4-9) and `PositionBadge` (line 19-26, uses private `GROUP_CLASSES` lines 12-17).
- `PositionBadge` component consumers (ALL are removed by this phase): `columns.tsx:5,71`, `PlayerTable.tsx:14,171`, `PlayerForm.tsx:14,158`, `StatsTab.tsx:2,34`. After the phase it has **zero** component consumers.
- `POSITION_GROUP` consumers that survive: `features/stats/PositionBreakdownTable.tsx:6,70` and `types/position.test.ts:2,9-12` (drift guard: POSITION_GROUP must cover every POSITIONS code).
- `ActualRoleBadge.tsx:3` explicitly says it does NOT import PositionBadge/GROUP_CLASSES.
- Recommendation: **do not delete `PositionBadge.tsx`**. `POSITION_GROUP` is still imported by two live files, and Phase 124 ROST-19 needs `GROUP_CLASSES`/the component colours. Leaving the unused `PositionBadge` export is harmless (no lint rule on unused exports; the file already carries a `react-refresh/only-export-components` disable).

## D. V18 migration (new file)
- Path: `backend/src/main/resources/db/migration/V18__drop_player_positions.sql`. Convention: `V<n>__snake_case.sql`, double underscore, forward-only; latest existing is `V17__add_match_formation.sql`.
- Analog style: V17 opens with a `-- Phase NNN (REQ-IDS): ...` comment block with D-decisions, then DDL. Suggested body:
```sql
-- Phase 123 (POS-12..POS-14): drop the preferred-positions table. Rows were exported from Cloud SQL
-- to local/preferred-positions-<date>.csv first (D-04); no code maps this table (D-05).
DROP TABLE player_positions;
```
- Excerpt of the V17 header style to copy: `V17__add_match_formation.sql:1-13` (see above comment block with `-- D-117-01:` bullets).
- Consequence: no table-drop precedent (V18 is the first). The `player_positions` PK/FK index drop automatically.

## E. Schema consumers in scripts
- `scripts/__tests__/db-migration.integration.test.sh`:
  - `:241-243` `assert_field_equals "[SC-1] source has 12 application tables" ... "12"`; `:244-246` target same -> change both labels and expected value to 11. (Does the Flyway image run all migrations including V18? Yes - source/target are Flyway-migrated, so count becomes 11 once V18 exists. Order matters: update in same commit as V18.)
  - `:400` `assert_row_count "[D-03.1] target player_positions = 4" "player_positions" "4" "${TARGET_URL}"` -> delete (it would error: table missing).
- `scripts/__tests__/db-migration-fixture.sql:24-28` - comment + four `INSERT INTO player_positions` rows (players 1,2,3). **Delete** (not named in CONTEXT, but INSERT would fail with ON_ERROR_STOP, `psql -f` at test line ~237).
- Assertion-count mechanism: `scripts/__tests__/README.md:140` says `**57 assertions.** Run: bash scripts/__tests__/db-migration.integration.test.sh`. Each suite self-checks its quoted figure against live `PASS_COUNT + FAIL_COUNT` via `verify_own_assertion_count` in `scripts/__tests__/_helpers.sh` (README lines 12-15). Deleting one `assert_row_count` -> **56**; the two table-count edits change values, not counts. Run the suite (Docker needed) and take the figure from its own output rather than trusting arithmetic.
- `scripts/seed-demo.sql`: `:9` TRUNCATE list contains `player_positions,` (remove that token - TRUNCATE of a dropped table errors); `:27-42` comment + `INSERT INTO player_positions (player_id, position) VALUES ... (13,'GK');` block (delete through the `;` at line 41ish); `:157-158` comment sentence "player_positions keeps them because Preferred Positions are not rewritten" (reword/remove; cheap prose fix). `scripts/__tests__/seed-demo.test.sh` has no `player_positions` reference (grep clean).
- `docs/DB-MIGRATION.md:409,~412` - dated run record (12 tables, `player_positions | 56`); **leave as written** per CONTEXT.
- Other files mentioning `player_positions`: `backend/.../V16PositionRewriteMigrationIT.java` (leave), `CLAUDE.md` (below).

## F. Export one-liner (checkpoint, no committed script)
Pattern from `scripts/db-export-cloudsql.sh`:
```bash
# lines 3-5: Cloud SQL Proxy binds 127.0.0.1:5432 (same as Homebrew Postgres): brew services stop postgresql@16
: "${CLOUDSQL_DATABASE_URL:?...}"          # line 12
: "${SQL_INSTANCE_CONN:?...}"              # line 13
cloud-sql-proxy "${SQL_INSTANCE_CONN}" &   # line 28
PROXY_PID=$!
trap 'kill "${PROXY_PID}" 2>/dev/null || true' EXIT   # line 33
sleep 3                                    # line 35
kill -0 "${PROXY_PID}"                     # liveness check, lines 38-40
pg_dump "${CLOUDSQL_DATABASE_URL}" --data-only ... > "${TEMP_FILE}"   # line 46
```
Suggested one-liner shape (columns per D-02; `Position` enum ordinal order = pitch order; the CSV `positions` order must be pitch order, so sort via a CASE/array_position over the 16-code list rather than alphabetically):
```bash
psql "${CLOUDSQL_DATABASE_URL}" -c "\copy (
  SELECT p.id, p.name, p.jersey_number, p.active,
         COALESCE(string_agg(pp.position, ';' ORDER BY array_position(
           ARRAY['GK','LB','LCB','CB','RCB','RB','CDM','LM','CM','RM','LCM','CAM','RCM','LW','ST','RW'], pp.position)), '') AS positions
  FROM players p LEFT JOIN player_positions pp ON pp.player_id = p.id
  GROUP BY p.id ORDER BY p.id) TO 'local/preferred-positions-$(date +%Y%m%d).csv' WITH (FORMAT csv, HEADER)"
```
(`\copy` must be a single line in psql; the plan should collapse it. Take the ordinal list from `Position.java`/`types/player.ts` at plan time - CLAUDE memory says never quote from memory. LEFT JOIN keeps players with no positions as an empty cell; planner states the choice.) Then `git check-ignore local/preferred-positions-*.csv`.

## G. CLAUDE.md "## Database" current bullet to update (line 714)
> `- 12 application tables across V1–V9 migrations: players, player_positions, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens (V1), team_standings (V3), import_log, external_matches (V9). Do not add new tables without a new Flyway migration. V10–V17 only alter or rewrite existing tables (columns, constraints, an index, V13's `squad_size` backfill, V14's position-code rename and V16's format-aware rewrite of player_match_position_minutes position codes, and V17's nullable `matches.formation` column with its 9v9 backfill) and add none, so V18 is the next migration.`

Update to: 11 application tables (drop `player_positions` from the list), V18 described as dropping `player_positions` (the first table removal), V19 next. Keep the "Do not add new tables without a new Flyway migration" sentence. Also line 20 of CLAUDE.md "Position badges ... `selected`" bullet and the `PositionBadge` mentions are UI notes, optionally annotate.

## Shared Patterns
- Ordering (ROADMAP): stop code reading/writing -> export -> V18, V18 commit lands with code removal; deploy via one `workflow_dispatch` of `.github/workflows/ci-cloudrun.yml` after CSV is confirmed.
- Gates: backend `cd backend && mvn -B test` then `mvn -B verify` (Docker; ITs touch `PlayerInfo`/`PlayerResponse` ctors); frontend `npm run lint && npm run test && npm run build`; `bash scripts/__tests__/db-migration.integration.test.sh` and `seed-demo.test.sh`; `bash scripts/__tests__/doc-links.test.sh` if docs touched.
- Calibration: no new guards/tests beyond updating existing assertions to absence checks.

## No Analog Found
None needed; V18 has a style analog (V17) but no table-drop precedent.

## Metadata
**Search scope:** backend/src, frontend/src, scripts/, docs/, CLAUDE.md
**Extraction date:** 2026-10-17
