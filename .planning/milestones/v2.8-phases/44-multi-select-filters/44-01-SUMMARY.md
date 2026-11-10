---
phase: 44-multi-select-filters
plan: "01"
subsystem: backend/stats
tags: [backend, stats, api, jpa, testcontainers]
dependency_graph:
  requires: []
  provides:
    - "GET /api/stats?tournamentIds=1&tournamentIds=2 — combined per-player aggregate stats"
    - "GET /api/stats/position-breakdown?tournamentIds=1 — combined position breakdown"
    - "AggregateStatsControllerIT — 4 passing Testcontainers tests proving combined math and per-player weighted %Min"
  affects:
    - frontend/src/api/stats.ts
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/cards/CardsPage.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
tech_stack:
  added: []
  patterns:
    - "List<Long>/@RequestParam(required=false) list binding in Spring MVC"
    - "':param IS NULL OR ... IN :param' JPQL pattern for nullable list filters"
    - "denominatorByPlayer Map<Long,Long> for per-player weighted %Min"
key_files:
  created:
    - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
  modified:
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - backend/src/main/java/com/futbold/stats/StatsService.java
    - backend/src/main/java/com/futbold/stats/AggregateStatsController.java
decisions:
  - "JPQL list null-guard: ':param IS NULL OR ... IN :param' instead of ':param IS EMPTY OR ...' — Hibernate SemanticException on IS EMPTY with bound params; null guard is correct"
  - "Service converts empty list to null before passing to repository — IN-clause with empty list is invalid JPQL even with IS NULL guard after it"
  - "AggregateStatResponse constructor order preserved: (playerId, playerName, appearances, goals, assists, minutesPlayed, minPerGame, pctMinutes)"
  - "findByPlayerIdWithMatchFiltered kept as single-param — player token view is out of scope for Phase 44"
metrics:
  duration_minutes: 25
  completed_date: "2026-06-14"
  tasks_completed: 3
  files_changed: 4
---

# Phase 44 Plan 01: Multi-Select Backend — List-Param Endpoints + Per-Player Weighted %Min

## One-Liner

Replaced single-param `tournamentId`/`season` aggregate stat endpoints with list-param `tournamentIds`/`seasons` IN-clause queries, added per-player weighted `%Min` denominator (`denominatorByPlayer` map from `findPlayerTournamentApps`), and proved correctness with a Testcontainers IT asserting two players' distinct `%Min` values (82.1 vs 100.0).

## What Was Built

### Task 1: List-param repository queries + per-player apps×duration query

`PlayerMatchStatRepository.java` updated:

- `findAggregateStats(List<Long> tournamentIds, List<String> seasons)` — groups by player, sums goals/assists/minutes, uses `':tournamentIds IS NULL OR m.tournament.id IN :tournamentIds'` guard
- `findPositionBreakdown(List<Long>, List<String>)` — same IN-clause filter applied consistently
- NEW `findPlayerTournamentApps(List<Long>, List<String>)` — returns `[playerId, tournamentId, gameDuration, appsCount]` grouped by `(pms.player.id, m.tournament.id, m.tournament.gameDuration)` — provides the per-player per-tournament data needed for the weighted `%Min` denominator

The JPQL guard pattern is `':tournamentIds IS NULL OR m.tournament.id IN :tournamentIds'`. Service converts empty lists to `null` before calling the repository (empty non-null list in an IN-clause is invalid JPQL even when guarded).

`findByPlayerIdWithMatchFiltered` left unchanged (still single-param `tournamentId`/`season`) — player token view filtering is out of Phase 44 scope.

### Task 2: List-param service with PER-PLAYER weighted %Min + controller list params

`StatsService.java`:

- `getAggregateStats(List<Long> tournamentIds, List<String> seasons)` — null-safe: `(list != null && !list.isEmpty()) ? list : null`
- Builds `denominatorByPlayer: Map<Long, Long>` from `findPlayerTournamentApps` rows: each player's denominator = `Σ(appsCount × gameDuration)` over that player's tournament rows with `gameDuration > 0`
- Per-row: `pctMinutes = round(totalMins / denominatorByPlayer.get(playerId) × 100, 1 decimal)` — null when denominator absent or 0
- `minPerGame = totalMins / totalApps` — unchanged, duration-independent (D-07)
- Removed old `tournamentRepository.findById().getGameDuration()` single-tournament lookup
- `getPositionBreakdown(List<Long>, List<String>)` — same null-to-safe-null pattern

`AggregateStatsController.java`:

- Both `@GetMapping` methods now bind `@RequestParam(required = false) List<Long> tournamentIds` and `@RequestParam(required = false) List<String> seasons`
- Spring MVC automatically collects repeated query params into the list

### Task 3: Testcontainers IT

`AggregateStatsControllerIT.java` — 4 tests, all passing:

**Fixture:**
- T1: `gameDuration=90`, season 2024
- T2: `gameDuration=50`, season 2024
- Player A: 1 app in T1 (90 min, 2 goals, 1 assist) + 1 app in T2 (25 min, 1 goal, 0 assists)
  - Combined: 2 apps, 3 goals, 1 assist, 115 mins
  - `%Min` = 115/(90+50)×100 = **82.1**
  - `Min/Game` = 115/2 = **57.5**
- Player B: 1 app in T1 only (90 min, 0 goals, 2 assists)
  - Combined: 1 app, 0 goals, 2 assists, 90 mins
  - `%Min` = 90/90×100 = **100.0**
  - `Min/Game` = 90/1 = **90.0**
  - If global denominator (140) applied: would be 64.3 — **explicitly asserted to NOT equal 64.3**

**Tests:**
1. `multiTournament_returnsCombinedTotalsWithOneRowPerPlayer` — asserts combined totals, one row per player, `%Min` 82.1 vs 100.0 (distinct), Player B ≠ 64.3
2. `singleTournament_returnsOnlyPlayersInThatTournament` — T2 only: Player A with 25 mins, `%Min` 50.0
3. `seasonFilter_returnsCombinedTotalsForSeason` — season=2024 gives same combined totals
4. `noFilter_returnsAllPlayersUnfiltered` — no params returns 2 players

## AggregateStatResponse Constructor Order

For frontend plan reference:

```java
new StatsDto.AggregateStatResponse(
    (Long) row[0],    // playerId
    (String) row[1],  // playerName
    apps,             // appearances (long)
    (Long) row[3],    // goals
    (Long) row[4],    // assists
    mins,             // minutesPlayed (long)
    minPerGame,       // Double | null — round(totalMins/totalApps, 1)
    pctMinutes        // Double | null — round(totalMins/denominatorByPlayer, 1)
)
```

## Per-Player Weighted Denominator Computation

```java
// In StatsService.getAggregateStats:
Map<Long, Long> denominatorByPlayer = new HashMap<>();
for (Object[] row : statRepository.findPlayerTournamentApps(safeTournamentIds, safeSeasons)) {
    Long playerId = (Long) row[0];
    // row[2] = gameDuration (Integer), row[3] = appsCount (Long)
    Object gameDurationRaw = row[2];
    Long appsCount = (Long) row[3];
    if (gameDurationRaw != null) {
        long gameDuration = ((Number) gameDurationRaw).longValue();
        if (gameDuration > 0) {
            denominatorByPlayer.merge(playerId, appsCount * gameDuration, Long::sum);
        }
    }
}
// Usage:
Long denom = denominatorByPlayer.get(playerId);
Double pctMinutes = (denom != null && denom > 0)
    ? Math.round((double) mins / denom * 100.0 * 10.0) / 10.0
    : null;
```

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] JPQL IS EMPTY operator incompatible with @Param-bound list parameters**

- **Found during:** Task 3 IT execution (ApplicationContext startup failure)
- **Issue:** The plan's PATTERNS.md pattern used `':tournamentIds IS EMPTY OR m.tournament.id IN :tournamentIds'`. Hibernate throws `SemanticException: Operand of 'is empty' operator must be a plural path` — the `IS EMPTY` operator only works on entity association collection paths (e.g., `entity.children IS EMPTY`), not on `@Param`-bound `List<>` parameters.
- **Fix:** Changed JPQL guard to `':tournamentIds IS NULL OR m.tournament.id IN :tournamentIds'` (null check on the parameter itself). Service converts empty list → null before calling the repository, so an empty list never reaches the `IN :param` clause (which would be invalid JPQL even with the null guard).
- **Files modified:** `PlayerMatchStatRepository.java`, `StatsService.java`
- **Commit:** 711b354

**2. [Rule 1 - Bug] Acceptance criterion: findPlayerTournamentApps grep count >= 2 in repository file**

- **Found during:** Task 1 verification
- **Issue:** The acceptance criterion expected `grep -c "findPlayerTournamentApps" PlayerMatchStatRepository.java >= 2 (declaration + signature)`. In a Java interface, a method appears exactly once as a single declaration+signature. The criterion was likely written expecting the name to appear in a JPQL body comment as well.
- **Actual state:** Method appears 1 time in the repository file (declaration), 2 times in `StatsService.java` (2 call sites). Functionally correct; criterion wording does not match Java interface semantics.
- **Resolution:** Accepted as documentation-only discrepancy; method is properly declared and wired.

**3. [Scope boundary] :tournamentId IS NULL in findByPlayerIdWithMatchFiltered**

- The acceptance criterion said "No remaining `:tournamentId IS NULL` substring in the file" — but `findByPlayerIdWithMatchFiltered` (line 106) still uses the single-param pattern. This query serves the player token view, which is explicitly deferred from Phase 44 scope (44-CONTEXT.md: "Multi-select on the public player token view — deferred"). No change made.

**4. [Environment] Docker Desktop daemon not running at start**

- Docker Desktop was installed but its unix socket (`~/.docker/run/docker.sock`) did not exist — the daemon was not running. Auto-resolved by opening Docker Desktop (`open -a Docker`), which created the socket. All 4 IT tests then passed.

## Known Stubs

None — all logic is fully implemented and tested.

## Threat Surface Scan

No new network endpoints beyond the existing `/api/stats` and `/api/stats/position-breakdown` paths. Both remain behind the same Spring Security authenticated session. The `List<Long>` and `List<String>` binding via Spring MVC rejects non-numeric tournament IDs at bind time (400), addressing T-44-01 from the threat model. No anonymous surface added.

## Self-Check: PASSED

| Check | Result |
|-------|--------|
| PlayerMatchStatRepository.java | FOUND |
| StatsService.java | FOUND |
| AggregateStatsController.java | FOUND |
| AggregateStatsControllerIT.java | FOUND |
| 44-01-SUMMARY.md | FOUND |
| Commit 0623da9 (Task 1 repo) | FOUND |
| Commit 2216627 (Task 2 service+controller) | FOUND |
| Commit 711b354 (JPQL IS NULL fix) | FOUND |
| Commit 33ad115 (Task 3 IT) | FOUND |
| IT tests passing (4/4) | CONFIRMED |
