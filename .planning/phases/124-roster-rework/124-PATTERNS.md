# Phase 124: Roster Rework - Pattern Map

**Mapped:** 2026-10-18
**Files analyzed:** 12
**Analogs found:** 11 / 12 (all analogs are git-tracked source under `backend/src` and `frontend/src`)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/.../player/PlayerDto.java` (add 2 fields to `PlayerResponse`) | model (DTO) | request-response | itself | exact |
| `backend/.../player/PlayerRepository.java` (aggregate `@Query`) | repository | CRUD/read aggregate | `stats/PlayerMatchStatRepository.java` (`findAggregateStats`) | role-match |
| `backend/.../player/PlayerService.java` (`findAll`/`toResponse`) | service | request-response | itself (lines 29-35, 117-122) | exact |
| `backend/.../player/PlayerControllerIT.java` | test | request-response | itself | exact |
| `frontend/src/types/player.ts` (`Player` gains 2 fields) | model | transform | itself | exact |
| `frontend/src/features/roster/columns.tsx` | component (column defs) | transform | `features/tournament/TournamentTable.tsx` (date and season columns) | exact |
| `frontend/src/features/roster/PlayerTable.tsx` (card stack) | component | request-response | itself | exact |
| `frontend/src/features/roster/PlayerRowActions.tsx` | component | event-driven | itself | exact |
| `frontend/src/features/roster/PositionBadge.tsx` | component | transform | itself | exact |
| `frontend/src/features/roster/ActualRoleBadge.tsx` (DELETE) | component | n/a | n/a | n/a |
| `frontend/src/features/roster/PlayerTable.test.tsx` (+ fixtures in other tests) | test | request-response | itself | exact |
| `CLAUDE.md` "Position badges" bullet | doc | n/a | n/a | prose fix |

Other `Player` fixtures that may need the new fields (if the fields are non-optional): `GetLinkDialog.test.tsx`, `PlayerForm.test.tsx`, `features/player-detail/PlayerDetailPage.test.tsx`, `features/cards/CardsPage.test.tsx`. Make the TS fields `string | null`. The compiler will then flag each fixture.

## Pattern Assignments

### `PlayerDto.java` + `PlayerService.java` (additive fields)

**Current record** (`PlayerDto.java` lines 8-14):
```java
public record PlayerResponse(Long id, String name, Integer jerseyNumber, String photoUrl, boolean active) {}
```
Append `LocalDate lastAppeared, String joinedSeason` (names are the planner's call).

**Callers to update.** `PlayerService.toResponse` (lines 117-122) is the only main-code constructor. It is used by `findById`, `create`, `update`, `deactivate`, `reactivate` and `uploadPhoto`. Decide whether single-player endpoints pass `null`/the real value. Tests only deserialize `PlayerResponse`, they never construct it.

**List path** (`PlayerService.java` lines 29-35):
```java
public List<PlayerDto.PlayerResponse> findAll() {
    return playerRepository.findAllByOrderByJerseyNumberAsc()
        .stream().map(this::toResponse).collect(Collectors.toList());
}
```
Fetch the aggregates once (one query, or two), index them by player id in a `Map`, and map into `toResponse`. This avoids N+1.

### `PlayerRepository.java` (aggregate query)

**Analog:** `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` lines 24-41. A JPQL text block returning `List<Object[]>`, with `@Param`.
```java
@Query("""
        SELECT pms.player.id, pms.player.name, COUNT(pms.id), ...
        FROM PlayerMatchStat pms
        JOIN pms.match m
        JOIN m.tournament t
        WHERE (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
        GROUP BY pms.player.id, pms.player.name
        """)
List<Object[]> findAggregateStats(@Param("tournamentIds") List<Long> tournamentIds, ...);
```
Imports: `org.springframework.data.jpa.repository.Query`, `org.springframework.data.repository.query.Param`.

Adapt it for this phase.
- **Last appeared (D-01, D-02):** `SELECT pms.player.id, MAX(m.matchDate) FROM PlayerMatchStat pms JOIN pms.match m WHERE pms.minutesPlayed > 0 AND m.matchDate IS NOT NULL GROUP BY pms.player.id`.
- **Joined (D-09, D-10):** `SELECT ms.player.id, MIN(t.season) FROM MatchSquad ms JOIN ms.match m JOIN m.tournament t WHERE t.season IS NOT NULL GROUP BY ms.player.id`. Any squad counts, SCHEDULED included. `MatchSquad` (see `match/MatchSquadRepository.java`) has `player` and `match`.
- Verify the entity field names (`matchDate`, `minutesPlayed`, `season`) against the entities before writing the queries. The columns are `minutes_played` (V1:57) and `tournaments.season VARCHAR(50)` (V1:22).

### `PlayerControllerIT.java`

**Analog:** itself. It uses `@SpringBootTest`, Testcontainers, `TestRestTemplate restTemplate`, `JdbcTemplate jdbcTemplate`, `baseUrl()`, and `@BeforeEach cleanUp` (`repo.deleteAll()`).
```java
var response = restTemplate.exchange(baseUrl(), HttpMethod.GET, null,
    new ParameterizedTypeReference<List<PlayerDto.PlayerResponse>>() {});
```
Seed matches, squads and stats with `jdbcTemplate`. Cases to add:
- never-played player (both fields null);
- squad-only player in a SCHEDULED match (Joined set, Last appeared null);
- tournament with a null season (ignored);
- multiple matches (latest date wins);
- minutes = 0 (does not count).

Gate: `cd backend && mvn -B verify` (Docker).

### `frontend/src/types/player.ts`

```ts
export interface Player { id: number; name: string; jerseyNumber: number; photoUrl: string | null; active: boolean; }
```
Add `lastAppeared: string | null; joinedSeason: string | null;` (match the backend names).

### `columns.tsx` (new Last appeared and Joined columns; Actions header; name cell)

**Analog:** `frontend/src/features/tournament/TournamentTable.tsx` lines 60-91. It uses `columnHelper.accessor` with an `?? undefined` accessor, `sortDescFirst`, `sortUndefined: 'last'` and date-fns formatting.
```tsx
columnHelper.accessor('season', { header: 'Season', cell: ({ getValue }) => getValue() ?? '—' }),
columnHelper.accessor(
  (row) => row.startDate ?? undefined,
  {
    id: 'startDate', header: 'Start Date', sortDescFirst: true, sortUndefined: 'last',
    cell: ({ getValue }) => { const v = getValue(); return v ? format(parseISO(v), 'MMM d, yyyy') : '—'; },
  }
),
```
Imports needed: `import { format, parseISO } from 'date-fns';`. The roster file uses a plain `ColumnDef<Player>[]` array, so use `{ id, accessorFn: p => p.lastAppeared ?? undefined, sortUndefined: 'last', sortDescFirst: true, sortingFn: 'basic', ... }`. Joined sorts ascending first, with no `sortDescFirst`. The `—` cell gets `aria-hidden` plus an sr-only span (see UI-SPEC copy).

**Name cell today** (`columns.tsx` lines 43-58) renders a `<Link>` for both states with `pointer-events-none` when inactive. Change it to a conditional (D-20):
```tsx
cell: ({ row }) => row.original.active
  ? <Link to={`/players/${row.original.id}`} className="font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">{row.original.name}</Link>
  : <span className="font-medium opacity-50 line-through">{row.original.name}</span>
```
Model: the avatar split on `player.active` at lines 28-34 (`PlayerAvatarLink` vs `PlayerAvatar`).

**Actions header today** (line 83): `header: () => <div className="text-right">Actions</div>` becomes `text-center`. Add `whitespace-normal` on the Actions cell. `BrandTable`'s cell class API needs checking (`components/ui/brand-table.tsx`) before assuming a per-column cell className prop exists. Drop `size="sm"` from the `PlayerRowActions` call.

**Badge swap:** replace `ActualRoleBadge` import and usage (lines 6, 69-71) with `PositionBadge`. Keep `flex flex-wrap gap-1`.

### `PlayerTable.tsx` (card stack)

**Analog:** itself, lines 118-170.
- Row 1 (lines 135-162): change `gap-2.5` to `gap-3`. Replace the name `<Link ... pointer-events-none>` with `<Link>` when active and `<span className="font-medium text-sm opacity-50 line-through block truncate">` when not. Move `#{jerseyNumber}` from under the name to the far right (`text-sm font-medium text-muted-foreground tabular-nums shrink-0`). Remove `PlayerRowActions` from row 1.
- Row 2 (lines 165-180): keep the IN-02 guard `roles && roles.length > 0`. Change the label to `text-xs ... font-medium w-14` and swap in `PositionBadge`.
- Add row 3: the always-rendered muted line `Last: {date|—} · {season}` per the UI-SPEC composition table, with `<span className="sr-only">Joined </span>` before the season.
- Add row 4 (`mt-3`, only when `canWrite`): `<PlayerRowActions align="start" ... />`.
- Remove the `ActualRoleBadge` import (line 14).
- `ACTIVE_GROUP_SORT` / `withActiveFirst` (lines 28-37) stay untouched. New columns only need to exist in `columns.tsx`.

### `PlayerRowActions.tsx`

**Analog:** itself. Remove the `lucide-react` imports, `SIZE_CONFIG` and the `size` prop. Keep the four `aria-label`s, the handler wiring, and the `player.active ? Deactivate : Reactivate` branch. Drop the `title` attributes. Add an `align` prop.
```tsx
<Button variant="outline" aria-label={`Edit ${player.name}`}
  className="h-7 rounded-full px-3 text-xs font-medium shadow-none text-muted-foreground hover:text-foreground"
  onClick={() => onEdit(player)}>Edit</Button>
```
Per-pill colors come from the UI-SPEC Color table (Reactivate `hover:text-green-600 hover:bg-green-50`; Delete `text-destructive border-destructive/50 hover:bg-destructive/10`). Container: `flex flex-wrap items-center gap-1` plus `justify-center` or `justify-start`. Divider: `<span className="w-px h-4 mx-1 bg-border" aria-hidden="true" />` before Delete.

### `PositionBadge.tsx`

**Analog:** itself. Drop `selected` from the `GROUP_CLASSES` type and values, and from the props.
```tsx
const GROUP_CLASSES: Record<string, string> = {
  gk: 'bg-yellow-100 text-yellow-700 border-yellow-300', def: '...', mid: '...', fwd: '...',
};
export function PositionBadge({ position }: { position: string }) {
  const group = POSITION_GROUP[position] ?? 'mid';
  return <Badge variant="outline" className={GROUP_CLASSES[group]}>{position}</Badge>;
}
```
Keep the `export const POSITION_GROUP` and its `eslint-disable-next-line react-refresh/only-export-components` line. Confirm with `grep -rn "selected" PositionBadge` consumers and that `PositionBreakdownTable` still imports `POSITION_GROUP`.

### `PlayerTable.test.tsx`

**Analog:** itself. Helpers `makePlayer(overrides)` (lines 9-15, add `lastAppeared: null, joinedSeason: null` defaults) and `renderTable(props)` (lines 17-32, wraps in `MemoryRouter`). Existing tests use `getByRole('button', { name: 'Edit Alice' })`, which must keep passing. Add:
- the negative-form tests for the deactivated name: `queryByRole('link', { name: 'Cara' })` is null in the table and in `within(screen.getByTestId('roster-cards'))`, and `tagName` is not `A`;
- sort-order tests clicking the Last appeared header twice (null last in both directions, deactivated players still below active ones);
- group-class assertions on the badges;
- `—` plus sr-only text.

Also check `actualRole.test.ts` and any existing test that referenced `ActualRoleBadge` or "secondary" styling. Run `grep -rn "ActualRoleBadge" frontend/src` before deleting.

## Shared Patterns

### Dash for missing values
**Source:** `TournamentTable.tsx` (`'—'`). **Apply to:** both new columns and the card line. The UI-SPEC adds `aria-hidden` plus sr-only text.

### Active/inactive split
**Source:** `columns.tsx` lines 28-34 (`row.original.active ? <PlayerAvatarLink .../> : <PlayerAvatar .../>`). **Apply to:** the desktop name cell and the card name (D-20).

### Truncate safety (CLAUDE.md)
`truncate` only on an `<a>` or `<span>` that is `block`, inside a `flex-1 min-w-0` parent. Never on `Button` or `Badge`. Assert `tagName` is not `BUTTON`.

### Date formatting
`format(parseISO(v), 'MMM d, yyyy')` from `date-fns`.

### Gates
`cd frontend && npm run lint && npm run test && npm run build`; `cd backend && mvn -B verify` (the player API changed). Vitest can be flaky in parallel on this box, so use `--no-file-parallelism` for the true result. Browser-only checks (360px fit, header centering, 768px no scroll) cannot run in jsdom.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| Per-player `MAX(date)` / `MIN(season)` aggregate keyed by player id, returned for the list endpoint | repository | `findAggregateStats` is the closest shape, but no existing query is joined back into a list DTO. Use the Map-by-id approach in `PlayerService.findAll`. |

## Metadata

**Analog search scope:** `frontend/src/features/roster`, `frontend/src/features/tournament`, `frontend/src/types`, `backend/src/main/java/com/futbold/{player,stats,match}`, `backend/src/test/.../player`
**Files scanned:** about 15
**Pattern extraction date:** 2026-10-18
