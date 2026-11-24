# Phase 142: Tournament Top Performers - Pattern Map

**Mapped:** 2026-11-24
**Files analyzed:** 9 (all tracked source)
**Analogs found:** 9 / 9

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` (add handler) | controller | request-response | same file, `getTournamentMatches` (L168-176) | exact |
| `backend/src/main/java/com/futbold/stats/StatsService.java` or `tournament/TournamentService.java` (narrow method) | service | CRUD read | `StatsService.getAggregateStats` (L221-259) + `TournamentService.findById` | role-match |
| `backend/.../stats/PlayerMatchStatRepository.java` (optional narrow query) | repository | CRUD read | `findAggregateStats` (L22-41) | exact |
| `backend/.../stats/StatsDto.java` or `playerview/PlayerViewDto.java` (row record) | model/DTO | transform | `StatsDto.AggregateStatResponse` (L31) | exact |
| `backend/src/test/.../playerview/PlayerViewControllerIT.java` (new tests) | test | request-response | same file `getTournamentDetail_*` (L520-560) | exact |
| `frontend/src/api/playerView.ts` (add `getTournamentTopPerformers`) | api client | request-response | `getTournamentMatches` (L50-53) | exact |
| `frontend/src/lib/queryKeys.ts` (add `viewTopPerformers`) | config | n/a | `viewMatches` (L81-82) | exact |
| `frontend/src/features/stats/TopPerformersTable.tsx` (opt-in props, row type) | component | transform | self | exact (modify) |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` (new last section + query) | component | request-response | self, `matchesQuery` L64-73 + Matches section L217-236 | exact (modify) |
| `frontend/src/features/tournament/TournamentDetailPage.test.tsx` and `TopPerformersTable.test.tsx` | test | request-response | self (vi.mock layout L72-95, `renderPage` L127-135) | exact |

## Pattern Assignments

### `PlayerViewController.java` new handler (controller, request-response)

**Analog:** same file, L165-176. Imports already present (`HttpServletRequest`, `HttpStatus`, `ResponseStatusException`, `List`). Add `StatsDto` import only if the response type lives there.

```java
@GetMapping("/api/player/{token}/tournaments/{tournamentId}/matches")
public List<MatchDto.MatchResponse> getTournamentMatches(
        @PathVariable String token, @PathVariable Long tournamentId, HttpServletRequest request) {
    Player player = (Player) request.getAttribute("resolvedPlayer");
    if (player == null) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
    }
    return matchService.findByTournamentId(tournamentId);
}
```

New handler: path `.../tournaments/{tournamentId}/top-performers`, same guard. The 404 for an unknown tournament comes from calling `tournamentService.findById(tournamentId)` first. Note `findById` is `toResponse(findOrThrow(id))` (TournamentService L49-51), so it 404s via `findOrThrow`. The service group is under the comment block L128-133 (93-02 D-06/D-08). Interceptor handles the 401 for an invalid or expired token, so no code is needed there.

### Backend query/service (service + repository, CRUD read)

**Analog:** `PlayerMatchStatRepository.findAggregateStats` (L22-41). No active-player filter, which is the D-11 pin.

```java
@Query("""
        SELECT pms.player.id, pms.player.name, COUNT(pms.id),
               COALESCE(SUM(pms.goals), 0), COALESCE(SUM(pms.assists), 0), COALESCE(SUM(pms.minutesPlayed), 0)
        FROM PlayerMatchStat pms
        JOIN pms.match m
        JOIN m.tournament t
        WHERE (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
          AND (:seasons IS NULL OR t.season IN :seasons)
        GROUP BY pms.player.id, pms.player.name
        ...
""")
List<Object[]> findAggregateStats(@Param("tournamentIds") List<Long> tournamentIds, @Param("seasons") List<String> seasons);
```

Two options (discretion): (a) a new narrow query selecting only id, name, goals sum and assists sum, with `HAVING SUM(goals) > 0 OR SUM(assists) > 0`; (b) reuse `statsService.getAggregateStats(List.of(id), null)` and filter and project in the service. Option (b) must also pass `null` seasons, since an empty list makes Hibernate throw (comment L222-223). Row cast idiom from L243-258: `(Long) row[0]`, `(String) row[1]`, `(Long) row[3]`. DTO: add a record beside `StatsDto.AggregateStatResponse` (L31) with exactly `Long playerId, String playerName, long goals, long assists`. Read-only service methods carry `@Transactional(readOnly = true)` (L~252).

### `PlayerViewControllerIT.java` (test)

**Analog:** the URL helpers (L104-118) plus `getTournamentDetail_*` (L520-560).

```java
private String tournamentMatchesUrl(String token, Long tournamentId) {
    return "http://localhost:" + port + "/api/player/" + token + "/tournaments/" + tournamentId + "/matches";
}
```

```java
Tournament tournament = tournamentRepository.save(Tournament.builder()
        .name("Detail Tournament").format(TournamentFormat.LEAGUE).season("2026").build());
var tokenResponse = restTemplate.postForEntity(playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
String token = tokenResponse.getBody().token();
var response = restTemplate.getForEntity(tournamentDetailUrl(token, tournament.getId()), Map.class);
assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
```

Invalid token: random UUID gives 401 with `error: INVALID_TOKEN`. Expired: `storedToken.setExpiresAt(LocalDateTime.now().minusDays(1))`, then 401 with an expired code (L540-560). Add `tournamentTopPerformersUrl` helper. Cases needed: valid token returns only rows with goals or assists and no extra fields (exact key set); a deactivated player is included (D-11, TOUR-09; see `PlayerViewDeactivatedResolutionIT` for deactivated setup); unknown tournament returns 404; a tournament with no matches returns `[]`; other-tournament stats are excluded. `setUp` (L121+) clears tokens, squads, matches and players. Stat rows need seeding via `PlayerMatchStatRepository` (check `@Autowired` block L56-71 and add one). Run with `mvn -B verify`.

### `frontend/src/api/playerView.ts` (api client)

**Analog:** L50-53.

```ts
getTournamentMatches: (token: string, tournamentId: number): Promise<Match[]> =>
  fetch(`${BASE}/${token}/tournaments/${tournamentId}/matches`, { credentials: 'include' }).then(r =>
    handleResponse<Match[]>(r)
  ),
```

Copy it for `getTournamentTopPerformers` returning `Promise<TopPerformerRow[]>`.

### `frontend/src/lib/queryKeys.ts`

**Analog:** L81-82, inside `tournaments`.

```ts
viewMatches: (tournamentId: number, token: string) =>
  ['player-view', 'tournament-matches', tournamentId, token] as const,
```

Add `viewTopPerformers` with `'tournament-top-performers'`. Manager mode can reuse `queryKeys.stats.aggregate(tab, tournamentIds, seasons)` (L95-96, `Tab` type from `statsFilterOptions`; check the exact tab value) or a new `tournaments.topPerformers(id)` key. Do not collide with the `/stats` page cache.

### `frontend/src/types/stats.ts`

Row type per D-09: `export type TopPerformerRow = Pick<AggregateStat, 'playerId' | 'playerName' | 'goals' | 'assists'>;` (AggregateStat at L52). Full `AggregateStat` rows still satisfy it.

### `TopPerformersTable.tsx` (component, transform)

Analog: itself. Key facts:
- L6-8 `interface TopPerformersTableProps { data: AggregateStat[] }`. Change to the narrow row type, and `PerformerRank.players` (L18-22) and `rankPlayers` (L33) too, so the existing tests stay green.
- L56-72: hooks come first, then `if (data.length === 0) return null;` (D-04, must stay for `/stats`).
- L79-83: root `<div className="mt-6">`, heading wrapper `<div className="mb-3"><h2 className={SECTION_HEADING_CLASS}>`.
- L85-88: the `cards.length === 0` branch already renders the empty box (`bg-white border rounded-lg p-4 ...` with `TOP_PERFORMERS_EMPTY_COPY`). On the tournament page, rows that are all zero already reach it.
- L135-142 name row: `<span className="flex items-center gap-2 min-w-0">` with an inner `<span className="truncate block min-w-0 text-sm">`. Do not change it.
- `StatsPage.tsx` L162 is `<TopPerformersTable data={aggregateStats} />` and must stay unchanged.

Suggested shape (discretion): an opt-in prop (e.g. `variant="section"` or `alwaysRender`). When set: skip the `data.length === 0` return, drop `mt-6`, drop the `mb-3` wrapper, and render `<h2 className="text-lg font-semibold">` inside a `space-y-3` root. The hooks-before-early-return rule (L57-58) applies; lint enforces it. The "always render" empty box shows the same `TOP_PERFORMERS_EMPTY_COPY`. The empty box's `hover:shadow-sm` is shipped; leave it.

### `TournamentDetailPage.tsx` (component, request-response)

**Analog:** itself, `matchesQuery` L64-73:

```tsx
const matchesQuery = useQuery({
  queryKey: isManager
    ? queryKeys.matches.all
    : queryKeys.tournaments.viewMatches(tournamentId, token!),
  queryFn: () =>
    isManager
      ? matchesApi.getAll()
      : playerViewApi.getTournamentMatches(token!, tournamentId),
  enabled: !authLoading && (isManager || !!token) && !isNaN(tournamentId),
});
```

Add a `topPerformersQuery` with the same shape. Manager: `statsApi.getAggregateStats({ tournamentIds: [String(tournamentId)] })` (the params take `string[]`, stats.ts L1 and L17-18). Token: `playerViewApi.getTournamentTopPerformers(token!, tournamentId)`. Add the `statsApi` import beside L7-8. Do NOT fold it into `isLoading` (L81, `tournamentQuery.isLoading || matchesQuery.isLoading`): UC-1 says the section must not delay the page's loading or not-found branches.

Section: place it as the last child of `<div className="space-y-6">` (L173), after the Cup Bracket block that ends around L252, in both formats. Sibling shape (L217-219):

```tsx
<div className="space-y-3">
  <h2 className="text-lg font-semibold">Matches</h2>
```

Render only when `topPerformersQuery.isSuccess`. On `isError`, log via `console.error` in a `useEffect` (the 70 WR-02 pattern in `RosterPage`; my grep on RosterPage found no `console.error` there, so locate the real instance with `grep -rn "console.error" frontend/src --include='*.tsx'` before copying). Loading or error render nothing.

### Frontend tests

**Analog:** `TournamentDetailPage.test.tsx`.
- Mocks at L72-95: add `getTournamentTopPerformers: vi.fn()` to the `@/api/playerView` mock, and mock `@/api/stats` (`statsApi.getAggregateStats`). The file has none today, so add one. Declare typed handles like L99-105.
- Order tests, L140-196 (`compareDocumentPosition(...) & Node.DOCUMENT_POSITION_FOLLOWING`): add Top Performers after Matches (LEAGUE) and after Cup Bracket (CUP).
- Dual-mode tests: L263 (`mockUser`, `mockSearch = new URLSearchParams('?token=...')`), L332 (session wins).
- `renderPage()` L127-135 and `makeTournament()` L107-120 are reusable. Note `beforeEach` must give the new mocks defaults, or the existing tests see `undefined`.
- Cases: empty array, all-zero rows (manager), loading renders nothing, error renders nothing plus a `console.error` spy, token mode passes through unchanged rows, and a deactivated player is ranked.
- `TopPerformersTable.test.tsx`: add tests for the opt-in (renders the empty box for `[]`, the h2 class is `text-lg font-semibold`, no `mt-6`) and keep the existing tests unchanged. Truncation test: assert only `tagName !== 'BUTTON'` and `data-slot !== 'badge'`.
- Red-check any new regression test (revert the fix, confirm it fails). Per memory, a bare `act()` around React Query leaves `isSuccess` false; use `findBy`/`waitFor`.

## Shared Patterns

### Token handler defense-in-depth
**Source:** `PlayerViewController.java` L171-174 (repeated in every handler). Apply to the new endpoint.

### Dual-mode query branching
**Source:** `TournamentDetailPage.tsx` L47-73 (`isManager`, `token!` with `enabled` gating `!authLoading && (isManager || !!token) && !isNaN(tournamentId)`).

### Empty lists to null at the service boundary
**Source:** `StatsService.java` L222-225. Never pass an empty list to the JPQL `IN` clause.

### No migration
V19 stays free. No table or schema change (D-11 is test-only).

## No Analog Found

| File | Role | Reason |
|---|---|---|
| Section-level `console.error` effect for a failed query | hook/effect | RosterPage grep returned nothing; find the actual WR-02 site before copying |
| `statsApi` mock in `TournamentDetailPage.test.tsx` | test | no existing mock of `@/api/stats` in that file; follow the L72-95 `vi.mock` shape |

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/{playerview,stats,tournament}`, `backend/src/test/.../playerview`, `frontend/src/{api,lib,types,features/stats,features/tournament}`
**Tracked-source gate:** all paths above are repo source files (TopPerformersTable.tsx and TournamentDetailPage.tsx confirmed via `git ls-files`); none are gitignored mirrors.
**Pattern extraction date:** 2026-11-24
