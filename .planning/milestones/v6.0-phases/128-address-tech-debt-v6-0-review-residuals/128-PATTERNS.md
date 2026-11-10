# Phase 128: Address tech debt: v6.0 review residuals - Pattern Map

**Mapped:** 2026-10-23
**Files analyzed:** 17 (all modifications; no new source files except one new test file)
**Analogs found:** 17 / 17 (every file is its own best analog, or has an in-repo sibling)

All paths are under `/Users/jaime/workspace/futbold`. All analogs are git-tracked source.

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `frontend/src/features/match/useMatchMutations.ts` | hook | request-response + cache invalidation | same file, `useUpdateSquad` / `useUpdateMatch` | exact |
| `frontend/src/features/match/useMatchMutations.test.ts` | test | spy on `invalidateQueries` | same file (`useUpdateSquad` tests) | exact |
| `frontend/src/features/import/useImportMutations.ts` | hook | request-response | same file `useConfirmImport` | exact |
| `frontend/src/features/import/useImportMutations.test.ts` (NEW) | test | spy | `match/useMatchMutations.test.ts` | exact |
| `frontend/src/features/match/useStatsMutations.ts` | hook | request-response | same file | exact |
| `frontend/src/features/match/useStatsMutations.test.ts` (NEW) | test | spy | `match/useMatchMutations.test.ts` | exact |
| `frontend/src/features/roster/columns.tsx` | component (column defs) | transform (sort) | same file `active` column custom sortingFn | role-match |
| `frontend/src/features/roster/PlayerTable.test.tsx` (S3/S4) | test | transform | same file S1/S2 | exact |
| `frontend/src/features/roster/PlayerRowActions.tsx` | component | render | same file | exact |
| `frontend/src/features/roster/PlayerTable.test.tsx` (P3) | test | render | same | exact |
| `frontend/src/features/roster/RosterPage.test.tsx` | test | event | same file lines 122-160 | exact |
| `backend/src/main/java/com/futbold/player/PlayerService.java` | service | CRUD | same file | exact |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | test (IT) | CRUD | same file `insertStat` (RETURNING id) | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | comment only | same | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | service | const | same | exact |
| `frontend/src/features/tournament/TournamentForm.tsx` (+ `.test.tsx`) | component | render | same | exact |
| 124/126 `*-REVIEW-DISPOSITION.md` | doc | table | same | exact |

NOTE: `useUpdateSquad` lives in `match/useMatchMutations.ts`, and the stats mutations (`useSaveMatchStats`, `useResetStatToEvents`) live in `frontend/src/features/match/useStatsMutations.ts`, NOT under `features/stats/`. There is no `useImportMutations.test.ts` or `useStatsMutations.test.ts` today.

## queryKeys (`frontend/src/lib/queryKeys.ts`)
- `players.all = ['players']` (line ~18); `tournaments.all = ['tournaments']` (line ~64); also `matches.all`, `matches.detail/squad/events`, `stats.match(id)`, `imports.log()`, `tournaments.bracket(id)`.
- Header rule: every invalidation resolves through this module, no raw literals. Prefix match means `players.all` also refetches any key starting with `'players'` only (other keys use `'player'`/`'player-view'`/`'player-detail'`, so they are NOT hit).
- Global `staleTime: 60*1000` at `frontend/src/lib/queryClient.ts:59`.

## Current invalidations (verified)

`useMatchMutations.ts`:
- `useCreateMatch` (L13-24): `matches.all`; `tournaments.bracket(tournamentId)` if given. No tournaments.all, no players.all.
- `useUpdateMatch` (L26-38), `useUpdateScore` (L40-52): `matches.all`, `matches.detail(id)`, bracket.
- `useUpdateStatus` (L54-64): `matches.all`, `matches.detail(id)`.
- `useDeleteMatch` (L66-72): `onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.matches.all })` (expression-body, single call; must become a block body to add two more).
- `useUpdateSquad` (L74-112): squad key + per-player `viewTournamentsManager`. No players.all.
- `useBulkReplaceEvents` (L114-129): `matches.events(matchId)` only.

`useImportMutations.ts` `useConfirmImport` (L18-33): `matches.all`, `matches.detail`, `stats.match`, `matches.events`, `matches.squad`, `imports.log()`. Add `tournaments.all` and `players.all`.

`useStatsMutations.ts`: `useSaveMatchStats` and `useResetStatToEvents` each invalidate only `stats.match(matchId)`. Add `players.all`.

## Which backend queries feed PlayerService activity (for D-128-02 list)

`PlayerService.loadActivity()` (L137-149) runs three `PlayerRepository` queries:
- `findLastAppearedDates` (PlayerRepository L26-33): `player_match_stats` JOIN `matches` WHERE `minutes_played > 0`, `MAX(m.matchDate)`. Reads stats rows, match date. No status filter.
- `findJoinedSeasons` (L41-49): `MatchSquad` JOIN match JOIN tournament, `MIN(t.season)`, no status filter. Fed by squad membership and the tournament's season.
- `findSeasonPositionMinutes` (L63-72): `player_match_position_minutes` JOIN stat JOIN match JOIN tournament, grouped by season/position, `HAVING SUM>0`.

Implications for the planner:
- Confirmed feeders: stats save and reset (minutes, position minutes), squad update (joinedSeason), import confirm (creates stats and squads), match delete (cascades all three).
- `useUpdateMatch` can change `match_date` (feeds lastAppeared) and, if `UpdateMatchDto` can move a match to another tournament, season (joinedSeason, lastSeason). Check `UpdateMatchDto`/`MatchService.update` for `tournamentId` and `matchDate` before deciding; if either is editable, add `players.all` to `useUpdateMatch`.
- `useUpdateStatus` and `useUpdateScore`: neither query filters on status or score, so neither feeds activity. Leave alone.
- `useBulkReplaceEvents`: events are not read by these queries (stats rows are). Check whether the backend bulk-replace also recomputes `player_match_stats`; if it does, it feeds lastAppeared and position minutes.
- `useCreateMatch`: a new match has no squad or stats, so it does not change activity (create is not in D-128-02's list).

## Pattern Assignments

### Mutation hooks (match, import, stats)
**Pattern to copy** (`useMatchMutations.ts` L66-72 shape, one call per key; block body):
```ts
export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => matchesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.players.all });
    },
  });
}
```
`useCreateMatch` gets `tournaments.all` unconditionally (outside the `if (tournamentId)`). `useConfirmImport` appends the two calls after `imports.log()`. Stats hooks append `players.all` in both `onSuccess` blocks. Imports already present; no new imports needed (`queryKeys` already imported in all three).

### Invalidation spy tests
**Analog:** `frontend/src/features/match/useMatchMutations.test.ts` L1-48 (header, `vi.mock` of the API module, QueryClient with retry off, `vi.spyOn(queryClient,'invalidateQueries')`, `renderHook` with `createElement(QueryClientProvider ...)` wrapper, `mutate`, `await waitFor(() => expect(result.current.isSuccess).toBe(true))`, `toHaveBeenCalledWith({ queryKey })`).
```ts
vi.mock('@/api/matches', () => ({
  matchesApi: { updateSquad: vi.fn(() => Promise.resolve([])) },
}));
...
const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
function wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}
const { result } = renderHook(() => useUpdateSquad(), { wrapper });
result.current.mutate({ matchId, squad });
await waitFor(() => expect(result.current.isSuccess).toBe(true));
expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.matches.squad(matchId) });
```
Extend that file's `vi.mock('@/api/matches')` factory with `create` and `delete` (add `vi.fn(() => Promise.resolve(...))`) and, since `useUpdateSquad` is the only import, add `useCreateMatch, useDeleteMatch` to the import. New files mock `@/api/imports` (`importsApi.confirm` resolves `{ matchId: 5 }`; `useConfirmImport` reads `data.matchId`) and `@/api/stats` (`statsApi.saveMatchStats`, `resetStatToEvents`). Memory note: red-check each (remove invalidation, see failure, restore); `waitFor(isSuccess)` as above is the proven pattern here.

### `columns.tsx` Last appeared / Joined (L~84-130)
**Current (verified)**: both columns use `accessorFn: (player) => player.X ?? undefined`, `sortUndefined: 'last'`, `sortingFn: 'basic'`; `lastAppeared` has `sortDescFirst: true`, `joinedSeason` has `sortDescFirst: false`. Comment at ~L86-92 (lastAppeared) explains `sortUndefined 'last' ... handles undefined only` and is the one to replace. `sortUndefined: 'last'` returns 1 for a null pair (non-antisymmetric), which is IN-01.
**Constraints for D-128-04**: `PlayerTable.tsx` stores sorting as `[ACTIVE_GROUP_SORT, ...userSort]` (L32-61, `INITIAL_SORTING`, normalizer), so active-first grouping is a pinned leading key, which is the precedent for a "pinned trailing key" mechanism. Custom `sortingFn` is inverted by TanStack on `desc`, so either (a) keep `sortUndefined: 'last'` for the null-vs-value case and add a `sortingFn` that only has to order non-null values (TanStack handles undefined vs value before calling sortingFn; the null-pair case is the only unsafe one, and a custom fn returning 0 does not get inverted since 0 stays 0; ties fall through to the next sort key and then original index), then add a jersey-ascending tiebreak via a pinned trailing sort key appended in the normalizer; or (b) a wrapper comparator reading direction. Read PlayerTable.tsx L32-61 before choosing. Existing precedent of a custom comparator: the `active` column `sortingFn` in columns.tsx (comment at PlayerTable.tsx L32).

**Tests to tighten** (`frontend/src/features/roster/PlayerTable.test.tsx` L674-699). Fixture `ACTIVITY_PLAYERS` (L632-639): null joinedSeason rows are Ivy Chen (jersey 4) and Dana Kim (jersey 2); null lastAppeared rows are Dana Kim (2) and Zane Myers (50, inactive). Replace
```ts
// Two null rows are not ordered by contract (sortUndefined 'last' returns 1 for a pair).
expect(order.slice(2, 4).sort()).toEqual(['Dana Kim', 'Ivy Chen']);
```
with `expect(order.slice(2, 4)).toEqual(['Dana Kim', 'Ivy Chen'])` (jersey 2 before 4) in BOTH S3 (asc) and S4 (desc, L689-699, same line). S1/S2 (L650-672) have null rows split across active/inactive groups so do not exercise a null pair; consider adding a second active null row to cover Last appeared, or accept S3/S4 coverage of the shared mechanism.

### `PlayerRowActions.tsx` (D-128-07)
Current L35 container `flex flex-wrap items-center gap-1 whitespace-normal ${justify}`; divider L75 `<span className="w-px h-4 mx-1 bg-border" aria-hidden="true" />` immediately followed by the Delete `<Button ... aria-label={`Delete ${player.name}`} ...>` (L76-84). Wrap both in `<span className="inline-flex items-center">` (a `div` would be fine too; keep non-wrapping, which is the `inline-flex` default `flex-wrap: nowrap`). Update the header comment (L15-21) to mention the group.
**P3 test** (`PlayerTable.test.tsx` L231-244): `del.previousElementSibling` stays the divider because the divider and button remain siblings inside the new wrapper; no test change needed. Assertion block:
```ts
const divider = del.previousElementSibling;
expect(divider?.tagName).toBe('SPAN');
expect(divider?.getAttribute('aria-hidden')).toBe('true');
expect(Array.from(divider?.classList ?? [])).toContain('bg-border');
```
If the wrapper is a `<span>` there is no conflict (the check is on the divider, not the wrapper). Browser check at 360px and 768px is manual (jsdom cannot show wrapping).

### `RosterPage.test.tsx` (D-128-08), L122-160
Current uses `fireEvent.click(screen.getAllByRole('button', { name: 'Deactivate Alex Ruiz' })[0])` (L138, L156) and `'Delete Alex Ruiz'` (L147, L158) with `confirmSpy = vi.spyOn(window,'confirm').mockReturnValue(confirmResult)` from `setup(confirmResult)` (L127-134). Replace `[0]` with a loop:
```ts
const buttons = screen.getAllByRole('button', { name: 'Delete Alex Ruiz' });
for (const b of buttons) fireEvent.click(b);
expect(confirmSpy).toHaveBeenCalledTimes(buttons.length);
```
(keep the exact-message `toHaveBeenCalledWith` and no-request assertions; for the accept test, count PATCH/DELETE requests per button via the `fetchMock` calls helper at L125). Await behavior: WR-05 fix (disposition L43) says await before negative assertions; keep existing awaits.

### `PlayerService.create` (D-128-05)
`PlayerService.java` L46-58: `return toResponse(playerRepository.save(player), loadActivity());` inside try. Add a constant next to the `PlayerActivity` record (L132-135):
```java
private static final PlayerActivity NO_ACTIVITY =
    new PlayerActivity(Map.of(), Map.of(), Map.of());
```
`toResponse` uses `.get(id)` (null-safe on `Map.of()`; `Map.of().get(key)` is fine for a non-null key) and `getOrDefault(id, List.of())`, so an empty snapshot yields nulls and `[]`, matching a brand-new player. Use `toResponse(playerRepository.save(player), NO_ACTIVITY)`. Other paths (L33, 55, 67, 77, 84, 120) keep `loadActivity()`. A record is declared after use in the file; a static field referencing a private nested record is fine. Existing ITs create players and read activity afterward, so they still pass.

### `PlayerControllerIT.java` (D-128-06)
**Analog in-file** (L109-116, `insertStat`):
```java
return jdbcTemplate.queryForObject("""
    INSERT INTO player_match_stats (match_id, player_id, minutes_played, source)
    VALUES (?, ?, ?, 'MANUAL') RETURNING id
    """, Long.class, matchId, playerId, minutesPlayed);
```
Seed blocks to convert: `seedActivity()` L60-107 (tournaments ids 1-3 via one multi-row `INSERT`, matches ids 1-5 with tournament_id literals, then `match_squads` and `player_match_stats` that use literal match ids 1-5) and `seedPositionMinutes()` L128-185 (tournaments 1-5, matches 1-5 mapped one-to-one, then `insertStat(3, current, 60)`, `insertStat(1,...)` etc. with literal match ids). Convert with small helpers, e.g. `private long insertTournament(String name, String format, String season)` and `private long insertMatch(long tournamentId, String date, String opponent, String status)`, each `queryForObject(... RETURNING id)`; capture into named locals (`t1..t5`, `m1..m5`) and replace every literal in the following inserts and `insertStat(m3, current, 60)`. Both seeds run after `cleanUp()` TRUNCATE (L53-57, which does not reset sequences, hence the id issue). Check the assertions at L~300-420 for literal ids (search `seedActivity()` return usage at L393 uses player ids only). Seed ordering note kept: "Match 3 is inserted before match 1" comment (L84) is about insert order of stats; keep the stats insert order. `matches.status` values and the date literals stay as-is. Run `cd backend && mvn -B verify` (Docker) per CLAUDE.md.

### Comment-only and string edits
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` L231-233 (verified): comment above `const byPct = [...badges].sort((a, b) => b.pct - a.pct || b.minutes - a.minutes)`; extend to say pct is a monotone function of minutes over one shared total so the order is effectively by minutes. No code change.
- `TournamentService.java` L29-30: `"Squad size is fixed once matches exist — delete the matches to change it."` (with period). `TournamentForm.tsx` L243: same text WITHOUT period, inside `<FormDescription>`. Default decision: add the period in the form. TEST IMPACT: `TournamentForm.test.tsx` L90 `LOCK_NOTE` has no period and is matched with exact `getByText(LOCK_NOTE)` at L129 (and `queryByText` at L152, L164), while L185 expects `${LOCK_NOTE}.` for the server-error toast. Adding the period to the form breaks L129 (exact match, and makes the L152/L164 negative assertions vacuous). Either change `LOCK_NOTE` to include the period and L185 to `LOCK_NOTE`, or (D-128-10 says "no test") use a regex/string update minimally. Planner must include the test edit, and note L185's text then matches both the description and the toast only when unlocked/locked states differ; check that `findByText` at L185 cannot find two elements. Add "keep in sync with" comments at both sites (TournamentService L28, TournamentForm L55 comment area or above FormDescription).

### Disposition files
Row format (`124-REVIEW-DISPOSITION.md` L37-44, `126-REVIEW-DISPOSITION.md` L33-39):
```
| Finding | Severity | Disposition | Source |
| IN-01 | info | open | - |
| IN-04 | info | fixed | commit `f2d32deb` |
```
Set `open` -> `fixed` and Source to ``commit `<sha>` `` for 124 IN-01..IN-05 and 126 WR-01, IN-02, IN-03 (the YAML frontmatter at the top of each file also lists ids at L6-30 in 124; check whether it carries a disposition field to update too). Do not add or reorder columns.

## Shared Patterns
- Cache refresh: one `queryClient.invalidateQueries({ queryKey: queryKeys.<x> })` per key, always via `queryKeys`; no guard over all mutations (D-128-03, calibration rule 5).
- Red-check each new test by reverting the production change (memory: bare `act()` can leave a test green on unfixed code; use `waitFor(isSuccess)`).
- Frontend gate: `cd frontend && npm run lint && npm run test && npm run build` (use `--no-file-parallelism` if the full vitest run flakes). Backend: `mvn -B test`, plus `mvn -B verify` for the IT change.
- Verification refresh (D-128-11): `gsd_run query verification.status` per phase 123-127, re-run `gsd-verifier` for `stale`; no `.planning/REQUIREMENTS.md`/ROADMAP/STATE in `covered_files`; never hand-write a digest. No source analog (process step).

## No Analog Found
| File | Reason |
|---|---|
| Stale verification refresh | Process step using GSD tooling, no code analog. |

## Metadata
**Search scope:** `frontend/src/{lib,features/match,features/import,features/roster,features/tournament,features/player-detail}`, `backend/src/{main,test}/java/com/futbold/{player,tournament}`, phase 124/126 disposition files.
**Pattern extraction date:** 2026-10-23
