# Phase 127: Roster Actual Positions by Last Season - Pattern Map

**Mapped:** 2026-10-22
**Files analyzed:** 14 (4 backend main, 2 backend test, 8 frontend)
**Analogs found:** 14 / 14 (all tracked source; no gitignored mirrors involved)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/player/PlayerRepository.java` (add query) | repository | batch aggregate read | same file `findJoinedSeasons` (35-49); join shape from `stats/PlayerMatchStatRepository.findPositionBreakdown` (65-84) | exact |
| `backend/src/main/java/com/futbold/player/PlayerService.java` (extend `PlayerActivity`, `loadActivity`, `toResponse`) | service | request-response, in-memory assembly | same file lines 125-146 | exact |
| `backend/src/main/java/com/futbold/player/PlayerDto.java` (`PlayerResponse` new field) | DTO | request-response | same file lines 10-18; shape `StatsDto.PositionMinuteResponse` | exact |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` (new `getAll_*` tests + seed) | test (IT) | request-response | same file `seedActivity` 60-98, `getAll_*` 216-246 | exact |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` (extend no-key assertion) | test (IT) | request-response | same file 208-212 | exact |
| `frontend/src/types/player.ts` (`Player` type) | type | n/a | same file 10-20 | exact |
| `frontend/src/features/roster/RosterPage.tsx` (drop breakdown query, memo from `players`) | component | request-response | same file 22-54 | exact |
| `frontend/src/features/roster/actualRole.ts` (doc comment only; logic unchanged) | utility | transform | itself | n/a |
| `frontend/src/features/roster/RosterPage.test.tsx` (PLAYERS fixture + new field) | test | request-response | same file 12-30 | exact |
| `frontend/src/features/roster/PlayerTable.test.tsx` (`makePlayer`) | test fixture | n/a | same file 9-17 | exact |
| `frontend/src/features/roster/PlayerForm.test.tsx` (line 68 literal) | test fixture | n/a | itself | exact |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` (lines 51, 556, 715, 830) | test fixture | n/a | itself | exact |
| `frontend/src/features/cards/CardsPage.test.tsx` (`makePlayer`, 28-36) | test fixture | n/a | itself | exact |
| `.planning/todos/pending/2026-10-19-roster-actual-positions-from-each-players-last-season.md` | todo | close by hand post-UAT | CLAUDE.md "never closes its own todos" | n/a |

## Pattern Assignments

### `PlayerRepository.java` - new "last season position minutes" query (repository, aggregate)

**Analog:** `/Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/player/PlayerRepository.java`

Existing aggregate shapes (lines 20-49), returns `List<Object[]>` keyed by player id, absent id == no data:
```java
    /** ... Returns [playerId, LocalDate]; a player with no qualifying row is simply absent. */
    @Query("""
            SELECT pms.player.id, MAX(m.matchDate)
            FROM PlayerMatchStat pms
            JOIN pms.match m
            WHERE pms.minutesPlayed > 0
            GROUP BY pms.player.id
            """)
    List<Object[]> findLastAppearedDates();

    @Query("""
            SELECT ms.player.id, MIN(t.season)
            FROM MatchSquad ms
            JOIN ms.match m
            JOIN m.tournament t
            WHERE t.season IS NOT NULL
            GROUP BY ms.player.id
            """)
    List<Object[]> findJoinedSeasons();
```

Position-minutes join to reuse, from `/Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` 69-84:
```java
            SELECT pmpm.stat.player.id, pmpm.stat.player.name, pmpm.position, SUM(pmpm.minutes)
            FROM PlayerMatchPositionMinute pmpm
            JOIN pmpm.stat pms
            JOIN pms.match m
            JOIN m.tournament t
            WHERE (...)
            GROUP BY pmpm.stat.player.id, pmpm.stat.player.name, pmpm.position
```
Row types: id `Long`, position `String`, `SUM(...)` is `Long` (StatsService casts `(Long) row[3]`, then `(int) mins`).

Recommended approach (planner's call per CONTEXT discretion): a single new query returning `[playerId, season (nullable), position, SUM(minutes)]` grouped by player, `t.season`, position (no `WHERE season IS NOT NULL`, so the D-127-04 all-null fallback data is present), then pick per player in `PlayerService`: if any row has non-null season, take lexical max season (`String::compareTo`) and keep only that season's rows; else use all rows (all null-season). One query keeps the "one aggregate, never per player" rule. JPQL has no window functions, so service-side pick is the lower-risk option. Add Javadoc in the same style (D-ids, "absent == empty").

---

### `PlayerService.java` - activity record and assembly (service)

**Analog:** `/Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/player/PlayerService.java`

Imports present: `java.time.LocalDate, HashMap, List, Map, UUID, Collectors`; add `com.futbold.stats.StatsDto` (cross-feature import; `StatsService` already uses `StatsDto.PositionMinuteResponse`) and `ArrayList` if needed.

Callers (lines 34-47): `findById` (`toResponse(player, loadActivity())`) and `findAll`. Both go through `toResponse`, so the new field also appears on single-player GET/create/update/deactivate responses; `PlayerControllerIT.getById_carriesLastAppearedAndJoinedSeason` (248+) is the matching precedent. No other code calls `new PlayerDto.PlayerResponse(`.

Core (lines 125-146):
```java
    /** Whole-team attendance facts, each keyed by player id; an absent id reads as null (D-05/D-11). */
    private record PlayerActivity(Map<Long, LocalDate> lastAppeared, Map<Long, String> joinedSeason) {}

    private PlayerActivity loadActivity() {
        Map<Long, LocalDate> lastAppeared = new HashMap<>();
        for (Object[] row : playerRepository.findLastAppearedDates()) {
            lastAppeared.put((Long) row[0], (LocalDate) row[1]);
        }
        Map<Long, String> joinedSeason = new HashMap<>();
        for (Object[] row : playerRepository.findJoinedSeasons()) {
            joinedSeason.put((Long) row[0], (String) row[1]);
        }
        return new PlayerActivity(lastAppeared, joinedSeason);
    }

    private PlayerDto.PlayerResponse toResponse(Player p, PlayerActivity activity) {
        return new PlayerDto.PlayerResponse(
            p.getId(), p.getName(), p.getJerseyNumber(), p.getPhotoUrl(), p.isActive(),
            activity.lastAppeared().get(p.getId()), activity.joinedSeason().get(p.getId())
        );
    }
```
Add a third map `Map<Long, List<StatsDto.PositionMinuteResponse>> lastSeasonPositionMinutes`; in `toResponse` use `getOrDefault(p.getId(), List.of())` so a no-minutes player serializes `[]` (frontend `deriveActualRoles([])` returns `[]`, success criterion 2). Update the findAll comment "two queries total" to three. Row-to-DTO idiom to copy (`StatsService.java` 267-277): `new StatsDto.PositionMinuteResponse(pos, (int) mins)` with `long mins = (Long) row[3];`.

---

### `PlayerDto.java` - `PlayerResponse` (DTO)

**Analog:** `/Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/player/PlayerDto.java` 10-18, and `/Users/jaime/workspace/futbold/backend/src/main/java/com/futbold/stats/StatsDto.java:7`
```java
    public record PlayerResponse(
        Long id, String name, Integer jerseyNumber, String photoUrl, boolean active,
        LocalDate lastAppeared,
        String joinedSeason
    ) {}
```
```java
    public record PositionMinuteResponse(String position, int minutes) {}   // StatsDto:7 - reuse, do not add a new type
```
Append e.g. `List<StatsDto.PositionMinuteResponse> lastSeasonPositionMinutes` as the last component (D-127-06). Frontend already consumes this exact `{position, minutes}` shape via `deriveActualRoles`. `PlayerViewDto`/`PlayerViewService` untouched (D-127-08). Test code deserializes `PlayerDto.PlayerResponse` (e.g. `createPlayer_returnsCreatedWithId`), so the new component needs to be Jackson-deserializable; a `List` of a public record is fine.

---

### `PlayerControllerIT.java` - multi-season fixture + tests

**Analog:** `/Users/jaime/workspace/futbold/backend/src/test/java/com/futbold/player/PlayerControllerIT.java`

Reset (52-58): `jdbcTemplate.execute("TRUNCATE player_match_stats, match_squads, matches, tournaments, players CASCADE");` (CASCADE also clears `player_match_position_minutes` via its FK to stats; no change needed).

Existing `seedActivity()` (60-98) uses tournament ids 1-3, matches 1-5, `player_match_stats` rows with `source 'MANUAL'`. It has NO position-minute rows and its players/ids are asserted by other tests, so write a separate `seedPositionMinutes()` helper (or extend carefully) rather than mutating the shared seed. Pattern to copy:
```java
        jdbcTemplate.execute("""
            INSERT INTO tournaments (id, name, format, season) VALUES
              (1, 'Spring League', 'LEAGUE', '2025-26'), (2, 'Fall Cup', 'CUP', '2024-25'), (3, 'Friendly', 'LEAGUE', NULL)
            """);
        jdbcTemplate.execute("""
            INSERT INTO matches (id, tournament_id, match_date, opponent, status) VALUES
              (1, 1, DATE '2026-03-14', 'Opp A', 'COMPLETED'), ...
            """);
        jdbcTemplate.update("""
            INSERT INTO player_match_stats (match_id, player_id, minutes_played, source) VALUES (3, ?, 60, 'MANUAL'), ...
            """, regular, ...);
```
Position minute rows need stat ids; copy from `V16PositionRewriteMigrationIT` 80-92: explicit `player_match_stats (id, match_id, player_id, goals, assists, minutes_played, source)` with fixed ids, then `INSERT INTO player_match_position_minutes (stat_id, position, minutes) VALUES (1, 'LB', 10), ...`. (Use position codes from `Position.java`; never quote the list from memory.) Create players through `restTemplate.postForEntity(baseUrl(), new PlayerDto.CreatePlayerRequest(name, jersey++), PlayerDto.PlayerResponse.class)`.

Assertion helpers/style (100-108, 216-246): `getAllByName()` returns `Map<String, Map<String,Object>>` (raw JSON maps), asserted with `assertThat(byName.get("X")).containsEntry("lastAppeared", "2026-03-21")`. For the list field, read `(List<Map<String,Object>>) byName.get("X").get("<fieldName>")` and assert position/minutes (e.g. `extracting`). Cases required by D-127-11: player A last season 2025-26 (ignores older 2024-25 minutes), player B last season 2024-25 (own season, differs from A), player C null-season-only (fallback, all minutes), player D real season + null-season minutes (null ignored), plus a player with no position minutes (`[]`). Keep names/`getAll_...` method naming, one `@Test` per behavior, comments citing D-127-xx like the 124 tests.

---

### `PlayerViewControllerIT.java` - extend no-key assertion

**Analog:** `/Users/jaime/workspace/futbold/backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` 205-212 (test `getStats_validToken_returns200WithAggregates`)
```java
        var raw = restTemplate.getForEntity(playerStatsUrl(token), Map.class);
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("positions");
        // Phase 124 (ROST-22/23): the roster-only lastAppeared/joinedSeason must not reach the token-reachable view.
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("lastAppeared");
        assertThat((Map<String, Object>) raw.getBody().get("player")).doesNotContainKey("joinedSeason");
```
Add one more `doesNotContainKey("<new field name>")` line with a `Phase 127 (ROST-25, T-124-01)` comment.

---

### `frontend/src/types/player.ts` - `Player` (lines 10-20)
```ts
export interface Player {
  id: number; name: string; jerseyNumber: number; photoUrl: string | null; active: boolean;
  /** ISO YYYY-MM-DD ... (D-01, D-03). */
  lastAppeared: string | null;
  /** Season (e.g. '2025-26') ... (D-12). */
  joinedSeason: string | null;
}
```
Add a required field with JSDoc, e.g. `lastSeasonPositionMinutes: { position: string; minutes: number }[];` (backend always emits `[]`, never null, so non-optional). Required => every `Player` literal below must be updated or `tsc -b` fails.

---

### `RosterPage.tsx` - lines 22-54 (component)

**Analog:** `/Users/jaime/workspace/futbold/frontend/src/features/roster/RosterPage.tsx`

Remove lines 27-46 (the `positionBreakdown` `useQuery`, its comment, and the `positionBreakdownError` `useEffect`), plus now-unused imports: `useEffect` (line 1; check no other use in file), `statsApi` (line 11). `queryKeys` stays (players query). Rewrite the memo (48-54):
```tsx
  const actualRoleByPlayerId = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const pb of positionBreakdown) {
      map.set(pb.playerId, deriveActualRoles(pb.positionMinutes));
    }
    return map;
  }, [positionBreakdown]);
```
to iterate `players` and `map.set(p.id, deriveActualRoles(p.lastSeasonPositionMinutes))`, deps `[players]`. `deriveActualRoles` sorts in place on a `.filter()` copy, so it does not mutate the field. Update the `actualRole.ts` header comment (line 3 mentions `statsApi.getPositionBreakdown()`), comment-only. `columns.tsx:68` consumer unchanged.

---

### Frontend `Player` literal fixtures (all must gain the new field)

Complete list (grep `lastAppeared`/`joinedSeason`; nothing else builds a `Player`):
- `/Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerTable.test.tsx` `makePlayer` defaults (lines 9-17) - fixing the default covers all `makePlayer` calls (e.g. 380, 632-637, 756)
- `/Users/jaime/workspace/futbold/frontend/src/features/cards/CardsPage.test.tsx` `makePlayer` defaults (lines 28-36)
- `/Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerForm.test.tsx` line 68 (inline literal)
- `/Users/jaime/workspace/futbold/frontend/src/features/roster/GetLinkDialog.test.tsx` lines 51, 556, 715, 830 (four inline `Player` literals)
- `/Users/jaime/workspace/futbold/frontend/src/features/roster/RosterPage.test.tsx` lines 14-17 (`PLAYERS` is untyped JSON served through stubbed `fetch`, so tsc will not flag it, but it should mirror the real shape)

Default pattern (copy):
```ts
  return { photoUrl: null, active: true, lastAppeared: null, joinedSeason: null, ...overrides };
```
add `lastSeasonPositionMinutes: []`.

### `RosterPage.test.tsx` - mocking (no breakdown mock exists today)

`RosterPage.test.tsx` does NOT mock `statsApi.getPositionBreakdown`: it stubs global `fetch` (lines 12-26), returning `PLAYERS` for URLs ending `/api/players` and `[]` for everything else (which is how the breakdown query was satisfied with an empty list). After the change the second query disappears; the `[]` fallback is harmless. There is currently no Actual Positions assertion in this file (grep for "actual" found nothing). Add a test here that serves `PLAYERS` with non-empty `lastSeasonPositionMinutes` and asserts the badges render, mirroring test `R1` style (lines ~50+, `findByRole('table')`, `within(table)`). Other files mocking `getPositionBreakdown` (`PlayerDetailPage.test.tsx:52,74,389`, `PlayerTradingCard.test.tsx:38`, `StatsPage.test.tsx:11,27,116`) concern surfaces that stay all-time (D-127-10): leave untouched. `PlayerTable.test.tsx` passes `actualRoleByPlayerId` as a prop and needs no behavior change.

## Shared Patterns

### Aggregate-by-player, absent == empty
**Source:** `PlayerRepository.findLastAppearedDates/findJoinedSeasons` + `PlayerService.loadActivity`. One query per fact, results folded into a `HashMap<Long, ...>` keyed by player id, missing id handled at `toResponse`. **Apply to:** the new repository query and service assembly.

### Roster data rides the single players query
**Source:** `RosterPage.tsx:22-25` (`queryKeys.players.all` / `playersApi.getAll`). No second query for roster data (124 D-03).

### T-124-01 boundary
New field only on `PlayerDto.PlayerResponse`; `PlayerViewDto`/`PlayerViewService` unchanged; extend the `doesNotContainKey` list in `PlayerViewControllerIT`.

### Error handling
No new error paths: read-only aggregation; existing `ResponseStatusException` -> `GlobalExceptionHandler` flow untouched.

## No Analog Found

None. (The "pick lexical MAX season, else all-time fallback" logic has no existing analog, but is a small in-service reduction over query rows; use RESEARCH-free judgement per CONTEXT. Lexical comparison: `String.compareTo`, consistent with `MIN(t.season)` in the DB.)

## Verification gates (CLAUDE.md)
`cd backend && mvn -B verify` (Docker; ITs gate CI) and `cd frontend && npm run lint && npm run test && npm run build`. Note memory: full `vitest run` can be flaky in parallel here; use `--no-file-parallelism` for the true result. Red-check the new RosterPage/IT tests against the unfixed code. Post-UAT, close the folded todo by hand (`resolves_phase: 127`).

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/{player,stats}`, `backend/src/test/java/com/futbold/{player,playerview,stats}`, `frontend/src/{features/roster,features/cards,types}`
**Pattern extraction date:** 2026-10-22
