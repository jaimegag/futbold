---
phase: 127-roster-actual-positions-by-last-season
reviewed: 2026-10-22T13:08:02Z
depth: standard
files_reviewed: 13
files_reviewed_list:
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerRepository.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/PlayerForm.test.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/roster/actualRole.ts
  - frontend/src/types/player.ts
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 127: Code Review Report

**Reviewed:** 2026-10-22T13:08:02Z
**Depth:** standard
**Files Reviewed:** 13
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

I reviewed the phase diff `887fad05..HEAD` across the 13 files in scope, checking it against
D-127-01..11 in `127-CONTEXT.md` and the calibration rules in CLAUDE.md.

**Backend.** `findSeasonPositionMinutes` (`PlayerRepository.java:62-72`) and
`pickLastSeasonPositionMinutes` (`PlayerService.java:159-182`) were traced row by row against the
IT fixture.

- **Season pick (D-127-01).** The lexical MAX runs in Java over non-null seasons only.
- **Merging tournaments (D-127-02).** SQL `GROUP BY t.season` merges tournaments that share a
  season string, and null seasons fall into a single group.
- **Null seasons (D-127-03, D-127-04).** The second pass drops null-season rows when a real season
  exists. When no real season exists, the player keeps every row, which is the all-time fallback.
- **Position-minute source (D-127-05).** Last season is decided from `player_match_position_minutes`
  only, so a stats row with no position rows (Current's 2026-27) cannot become the last season.
- **Zero-minute seasons.** `HAVING SUM > 0` stops a season with only zero-minute rows from being
  picked.
- **Order.** The query sorts by `player, season, SUM DESC, position`, and that order holds inside
  the chosen season, which is what the IT's `containsExactly` assertions depend on.
- **Types and empty lists.** The casts are safe: Hibernate 6 returns `Long` for both `SUM(int)` and
  the id. An absent player id becomes `List.of()`, never null.
- **Player-view boundary (D-127-08).** The T-124-01 boundary holds: `PlayerViewDto` and
  `PlayerViewService` are untouched, and the `doesNotContainKey` assertion was extended.
- **Season format.** The tournament form only accepts `YYYY` and `YYYY-YY` (zod regex in
  `TournamentForm.tsx:23-27`, and `''` becomes null), so Java's `compareTo` and Postgres collation
  give the same order for every season the app writes. The mixed `2025` vs `2025-26` case is the
  caveat D-127-01 already accepts.

**Frontend.** `RosterPage` drops the all-time breakdown query and its error effect (D-127-07) and
builds `actualRoleByPlayerId` from `players`. `deriveActualRoles` is unchanged, and it sorts a
filtered copy, so it never mutates the query cache. The `/api/stats/position-breakdown` endpoint and
its other consumers (`StatsPage`, player detail, trading card) are untouched (D-127-10).

**Tests.** The R2 test is a real regression detector. It serves a disagreeing all-time breakdown
(GK 500) and asserts that no breakdown URL was fetched, so the pre-phase component fails it, as the
SUMMARY's red-check confirms. The IT fixture covers different last seasons per player, merging
across tournaments, a stats row with no position rows, null-only fallback, null-next-to-real, the
zero-minute season and the never-played empty list.

**Things I checked that are not regressions.** Nothing invalidates `players.all` after a match-stats
save or a tournament season edit, so badges can be up to 60s stale (the `staleTime`). This is not a
regression: the removed `position-breakdown` key was never invalidated by stats saves either, and
`joinedSeason` (Phase 124) has the same dependency. `PlayerDto` now imports `StatsDto`, which adds a
player→stats package edge. D-127-06 required reusing the existing `PositionMinuteResponse` shape, so
that is intended. Per-request cost of `loadActivity()` on single-player endpoints is a performance
issue, which is out of scope for this review.

No blockers and no warnings. Two Info items follow. Both are cheap prose or type corrections.

## Info

### IN-01: `findAll` comment miscounts its queries and claims a single snapshot that Postgres READ COMMITTED does not give

**File:** `backend/src/main/java/com/futbold/player/PlayerService.java:36`

**Issue:** The comment reads "One snapshot for the player list and the aggregate rows; three queries
total, never one per player." The comment explicitly includes the player list, so `findAll` actually
issues four statements: `findLastAppearedDates`, `findJoinedSeasons`, `findSeasonPositionMinutes`
and `findAllByOrderByJerseyNumberAsc`.

"One snapshot" is also wrong. `@Transactional(readOnly = true)` keeps the database's default
isolation, which is READ COMMITTED on Postgres, so each statement gets its own snapshot. A stats save
that commits between two of the queries can make `lastAppeared` and `lastSeasonPositionMinutes`
disagree for one response. For one manager user this does no harm, but the comment states a
guarantee the code does not provide. The wording predates this phase, and this phase edited the line
and added a third aggregate query.

**Fix:** Prose only. Per calibration rule 2, cheap prose fixes are exempt from the round limit.
```java
// One pass for the whole roster: the player list plus three aggregate queries, never one per
// player. Separate statements under READ COMMITTED, so the aggregates are not a single snapshot.
```

### IN-02: `Player.lastSeasonPositionMinutes` is typed as always present, but `RosterPage` defends against it being absent

**File:** `frontend/src/types/player.ts:23`, `frontend/src/features/roster/RosterPage.tsx:26-32`

**Issue:** The type declares `lastSeasonPositionMinutes: PositionMinute[]` as non-optional.
`RosterPage` reads `p.lastSeasonPositionMinutes ?? []`, and its comment says this covers "an API
without the field" (version skew, for example a backend rollback while a tab still holds the new
bundle).

The type and the runtime contract disagree:
- To TypeScript, the `??` is dead code. A future reader may delete it, or a `no-unnecessary-condition`
  lint rule may flag it.
- Any second consumer of the field gets no compiler hint that it can be missing.

The impact is small. CI deploys the backend before the frontend (`ci-cloudrun.yml:216` then `:233`),
so the normal skew is a new backend serving an old bundle, which simply ignores the extra field.

**Fix:** Pick one contract. Either mark the field optional so the type matches the defence. As a
side effect, the seven fixture edits made in Plan 02 become unnecessary:
```ts
lastSeasonPositionMinutes?: PositionMinute[];
```
Or keep it required and drop the "API without the field" sentence from the `RosterPage` comment, so
the `??` reads as belt-and-braces rather than a stated skew contract.

---

_Reviewed: 2026-10-22T13:08:02Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
