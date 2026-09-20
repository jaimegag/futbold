# Phase 100: Filter Defaults & Roster Ordering - Pattern Map

**Mapped:** 2026-09-20
**Files analyzed:** 5 modified (CardsPage.tsx, PlayerTradingCard.tsx, PlayerTable.tsx, REQUIREMENTS.md, ROADMAP.md) + 1 possible new module (shared option-order const) + 3 test files
**Analogs found:** 5 / 5 (this phase is a behavioral correction against an existing oracle file, not new-surface work — the "closest analog" for every touched file is another already-shipped file in the same trio)

**Note on scope:** CONTEXT.md already names every file and exact line to change. This document's
job is NOT to re-list that — it is to give the planner the verbatim code the CONTEXT.md line numbers
point at (several have drifted since discussion) plus the structural facts CONTEXT.md asked to have
confirmed (no `active` column in `columns.tsx`, no existing pinned-sort comparator anywhere, exactly
one current consumer of `defaultTournamentSelection`).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `frontend/src/features/cards/CardsPage.tsx` | component (page) | request-response (filter state → query params) | `frontend/src/features/stats/StatsPage.tsx` | exact — same tab/season/tournament filter shape, StatsPage already ships the target order+default |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | `frontend/src/features/stats/StatsPage.tsx` (for order/default/seeding) and `CardsPage.tsx` (for the seed-once ref idiom) | exact for order/default; role-match for the player-scoped tournament fallback (no existing analog for D-100-04's per-player active-flag fallback — closest is its own current `createdAt DESC` fallback, unchanged) |
| `frontend/src/features/roster/PlayerTable.tsx` (sort comparator) | component / table-config | transform (client-side row ordering) | none in-repo for a *pinned/grouped* comparator — `MatchTable.tsx`/`TournamentTable.tsx` only set `sortDescFirst: true` on a column def, which is a different mechanism (initial direction, not grouping) | no analog — confirmed absent, see "No Analog Found" |
| `frontend/src/features/roster/columns.tsx` (possible hidden column) | component / table-config | transform | `frontend/src/features/roster/columns.tsx` itself — six existing `ColumnDef` entries are the only local convention for shape | role-match (self) |
| shared option-order const (new file, D-100-06 discretion) | utility/constant | n/a | `frontend/src/types/player.ts`'s `POSITIONS` array (exported ordered tuple consumed by multiple features) | role-match |
| `.planning/REQUIREMENTS.md` amendment | doc | n/a | prior precedent: 85-06, 87-02 in-phase restatements (not read here; CONTEXT.md already cites them) | n/a — doc edit, no code pattern needed |

## Pattern Assignments

### `frontend/src/features/cards/CardsPage.tsx` (component, request-response)

**Analog:** `frontend/src/features/stats/StatsPage.tsx` (the oracle — ships the target order, default, and seeding helper already; this file is NOT touched by this phase)

**Verified line numbers as of 2026-09-20** (CONTEXT.md's citations for `StatsPage.tsx` are accurate; only `CardsPage.tsx`'s own citations needed re-checking against the live file, given below per-item):

**Target tab type + order** (`StatsPage.tsx:14, 104-108`):
```typescript
type Tab = 'all-time' | 'by-season' | 'by-tournament';
...
const tabs: { id: Tab; label: string }[] = [
  { id: 'by-tournament', label: 'By Tournament' },
  { id: 'by-season', label: 'By Season' },
  { id: 'all-time', label: 'All Time' },
];
```

**Target default state** (`StatsPage.tsx:31`):
```typescript
const [tab, setTab] = useState<Tab>('by-tournament');
```

**The helper D-100-03 reuses, verbatim, including its export comment** (`StatsPage.tsx:16-28`):
```typescript
// Seeds the "By Tournament" selection (D-06): the manager-flagged active tournament if one
// exists, else the first tournament in the list (today's pre-phase fallback), else empty.
// Pure — no hooks, no side effects — so the seeding rule is unit-testable directly.
// Intentional named export of a pure helper alongside the page component (92-03 Task 1) —
// fast-refresh is unaffected in practice since this export never changes independently of
// the component that uses it.
// eslint-disable-next-line react-refresh/only-export-components
export function defaultTournamentSelection(tournaments: Tournament[]): string[] {
  if (tournaments.length === 0) return [];
  const active = tournaments.find(t => t.isActive);
  const chosen = active ?? tournaments[0];
  return [String(chosen.id)];
}
```
**Confirmed: this is the ONLY current consumer.** `grep -rn "defaultTournamentSelection"` across
`frontend/src/` returns exactly `StatsPage.tsx` (definition + two call sites) and
`StatsPage.test.tsx` (import + 6 assertions). Neither `CardsPage.tsx` nor `PlayerTradingCard.tsx`
imports it today — D-100-03 gives it its first two cross-feature consumers. This is exactly the
moment D-100-06 flags as "worth a deliberate choice" on relocation vs. in-place import.

**What CardsPage.tsx has TODAY that must change (verified live, 2026-09-20 — matches CONTEXT.md citations exactly):**

Tab type + array, current wrong order (`CardsPage.tsx:11-17`):
```typescript
type Tab = 'all-time' | 'by-season' | 'by-tournament';

const tabs: { id: Tab; label: string }[] = [
  { id: 'all-time', label: 'All Time' },
  { id: 'by-season', label: 'By Season' },
  { id: 'by-tournament', label: 'By Tournament' },
];
```

Current default (`CardsPage.tsx:20`):
```typescript
const [tab, setTab] = useState<Tab>('all-time');
```

Current bare-`tournaments[0]` seed effect to be replaced with `defaultTournamentSelection(tournaments)` (`CardsPage.tsx:45-53`):
```typescript
const seededTournaments = useRef(false);
useEffect(() => {
  if (!seededTournaments.current && tournaments.length > 0) {
    setSelectedTournamentIds([String(tournaments[0].id)]);
    seededTournaments.current = true;
  }
}, [tournaments]);
```
(the season-seeding effect directly below, `:55-61`, is untouched — D-100-03 only concerns the
tournament arm)

**`isEmptySelection`, unchanged shape but the D-100-05 fallback plugs in near here** (`CardsPage.tsx:63-65`):
```typescript
const isEmptySelection =
  (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
  (tab === 'by-season' && selectedSeasons.length === 0);
```
Note: `CardsPage.tsx` has NO existing All-Time-fallback path — `StatsPage.tsx` doesn't have one
either (it doesn't need D-100-05 since it isn't the empty-state-on-load surface named in CONTEXT.md
the same way). The planner must design this fallback fresh; there is no copy-paste source for it in
this codebase. The nearest available shape is the `length > 0` guard idiom itself — an `else` branch
on the same effect (or a second effect keyed on `tournaments.length === 0 && !seeded`) that calls
`setTab('all-time')` once. Must not fire before the query resolves (avoid a flash to All Time while
`tournaments` is still `[]` from an unresolved query) — gate on the query's own loading flag, which
`CardsPage.tsx` already tracks (`tournamentsLoading`, `:34`).

**Controlled mount into the card, unchanged by this phase** (`CardsPage.tsx:166-174`):
```typescript
players.map(player => (
  <div key={player.id} className="mx-auto w-full max-w-[357px]">
    <PlayerTradingCard
      playerId={player.id}
      player={player}
      controlledTab={tab}
      controlledSeasons={tab === 'by-season' ? selectedSeasons : []}
      controlledTournamentIds={tab === 'by-tournament' ? selectedTournamentIds : []}
    />
  </div>
))
```

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** `StatsPage.tsx` for order/default; own file for the rest (seed-once + WR-01 reset are established patterns already living here).

**Tab type + current wrong default** (verified live — `PlayerTradingCard.tsx:21`, `:52`; CONTEXT.md's citations are exact):
```typescript
type Tab = 'all-time' | 'by-season' | 'by-tournament';   // :21 — unchanged, order lives only in the JSX array below
...
const [tab, setTab] = useState<Tab>('all-time');           // :52 → must become 'by-tournament'
```

**`isControlled` branch** (`:144-145`):
```typescript
const isControlled = controlledTab !== undefined;
const activeTab = isControlled ? controlledTab : tab;
```

**Player-scoped tournaments query — this is what D-100-04's active-flag-fallback must be layered onto** (`:155-161`):
```typescript
const { data: tournaments = [] } = useQuery({
  queryKey: token
    ? queryKeys.players.viewTournaments(token)
    : queryKeys.players.viewTournamentsManager(playerId),
  queryFn: () => (token ? playerViewApi.getTournaments(token) : playerViewApi.getManagerTournaments(playerId)),
  enabled: !isControlled,
});
```
**Structural fact for the planner:** this query returns `Tournament[]` already scoped to the
player's played-in list (`findByPlayerSquadMembership`, ordered `createdAt DESC` server-side — see
Backend section below). `defaultTournamentSelection(tournaments)` as ALREADY WRITTEN (see above)
already does exactly D-100-04's fallback semantics for free: `tournaments.find(t => t.isActive) ??
tournaments[0]` — since `tournaments` here is the player-scoped list, `.find(t => t.isActive)`
naturally returns `undefined` when the globally-active tournament is absent from this player's list,
falling through to `tournaments[0]` which is the newest played-in tournament (today's unchanged
`createdAt DESC` behaviour). **No new fallback logic is needed here beyond calling the same helper**
— D-100-04 reads as a new rule but the existing helper's signature already implements it correctly
against a player-scoped array. Worth flagging explicitly to the planner since CONTEXT.md frames it as
a distinct decision.

**Current bare-`tournaments[0]` seed effect to replace** (`:167-173`):
```typescript
const seededTournaments = useRef(false);
useEffect(() => {
  if (!isControlled && !seededTournaments.current && tournaments.length > 0) {
    setSelectedTournamentIds([String(tournaments[0].id)]);
    seededTournaments.current = true;
  }
}, [isControlled, tournaments]);
```

**Season seed effect, unchanged** (`:175-181`):
```typescript
const seededSeasons = useRef(false);
useEffect(() => {
  if (!isControlled && !seededSeasons.current && sortedSeasons.length > 0) {
    setSelectedSeasons([sortedSeasons[0]]);
    seededSeasons.current = true;
  }
}, [isControlled, sortedSeasons]);
```

**WR-01 reset — the guard D-100-05's fallback must not fight** (`:183-190`):
```typescript
// WR-01: when the player/token context changes (card re-used without a full page
// reload — e.g. the manager cardView toggle between two players), clear the one-time
// seed guards so the filter defaults re-seed for the new player. Without this the
// refs stay true and the dropdowns silently fail to populate for the second player.
useEffect(() => {
  seededTournaments.current = false;
  seededSeasons.current = false;
}, [token, playerId]);
```
**Implication for D-100-05:** any new "empty list → All Time" effect needs its OWN one-shot guard
(a third ref, e.g. `seededEmptyFallback`), also reset in this same `[token, playerId]` effect —
otherwise the fallback fires once ever instead of once per player, and a second player with a
non-empty tournament list could get stuck on a prior player's All-Time fallback tab.

**Uncontrolled `Select` — current wrong option order** (verified live, `:265-274`; CONTEXT.md said
`:265-274`, exact match):
```tsx
<Select value={tab} onValueChange={(v) => setTab(v as Tab)}>
  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectItem value="all-time">All Time</SelectItem>
    <SelectItem value="by-season">By Season</SelectItem>
    <SelectItem value="by-tournament">By Tournament</SelectItem>
  </SelectContent>
</Select>
```
Target order (D-100-01): `by-tournament`, `by-season`, `all-time` `SelectItem`s, matching
`StatsPage.tsx`'s `tabs` array order exactly.

**`tournaments.length > 0` guard gating the dropdown render** (`:287`, verified — matches CONTEXT.md):
```tsx
{tab === 'by-tournament' && tournaments.length > 0 && (
  <div className="flex-1 min-w-0">
    <MultiSelectDropdown ... />
  </div>
)}
```
This is the D-98-04 empty-state render path already in place — D-100-05 only needs `tab` to resolve
to `'all-time'` when this condition is false, not a new render branch.

---

### `frontend/src/features/roster/PlayerTable.tsx` (component/table-config, transform)

**Analog:** none for the grouping mechanism itself (see "No Analog Found"); the row-model iteration
pattern below is the reason a single comparator fix reaches both renderers.

**Current default sort** (`:29-31`, verified live — matches CONTEXT.md exactly):
```typescript
const [sorting, setSorting] = useState<SortingState>([
  { id: 'jerseyNumber', desc: false }, // default sort: jersey number ascending
]);
```

**Table instance** (`:35-42`):
```typescript
const table = useReactTable({
  data: players,
  columns,
  state: { sorting },
  onSortingChange: setSorting,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
});
```
`@tanstack/react-table` is pinned at `^8.21.3` (`frontend/package.json`) — v8 API surface, so
`ColumnDef.sortingFn` (a `SortingFn<Player>` — `(rowA, rowB, columnId) => number`) and a fully custom
`onSortingChange` wrapper are both available. No `sortingFns` registry override is used anywhere in
this codebase today (confirmed by grep — see "No Analog Found").

**Desktop consumer — `rowClassName` reads `row.original.active` directly, confirming rows carry the
flag needed for any comparator** (`:54-63`):
```tsx
<BrandTable
  table={table}
  columnCount={columns.length}
  emptyMessage="No players yet. Add your first player."
  rowClassName={(row) =>
    !row.original.active
      ? 'opacity-60 bg-muted/30 [&_td]:py-3'
      : 'bg-white [&_td]:py-3'
  }
/>
```

**Mobile consumer — confirmed same row model, verified live at line 78** (CONTEXT.md cited `:78`,
exact):
```tsx
table.getRowModel().rows.map(row => {
  const player = row.original;
  ...
```
Both `BrandTable`'s internal render (desktop) and this `.map` (mobile, inside `md:hidden
space-y-2`, `:72`) walk `table.getRowModel().rows` — the same array, produced by
`getSortedRowModel()` off the single `sorting` state above. **This is the concrete proof for D-100-08's
claim: exactly one fix point.** Whichever mechanism the planner chooses (wrapped `onSortingChange` vs.
hidden synthetic column contributing a leading `sortingFn`), it need only affect the array
`table.getSortedRowModel().rows` resolves to — no second call site to touch.

---

### `frontend/src/features/roster/columns.tsx` (table-config, transform)

**Confirmed: no `active`/status column exists.** Full column id/accessor inventory, verified live
2026-09-20 (matches CONTEXT.md's claim exactly):

| Column | `id` or `accessorKey` | Sortable? |
|--------|------------------------|-----------|
| avatar | `id: 'photo'` | no (no accessor, header `''`) |
| jersey | `accessorKey: 'jerseyNumber'` | yes (default TanStack behavior) |
| name | `accessorKey: 'name'` | yes |
| preferred positions | `accessorKey: 'positions'` | yes (array — sorts by reference/coercion today, not meaningfully used) |
| actual role | `id: 'actualRole'` | yes (no accessor fn — likely not usefully sortable already; not this phase's concern) |
| actions | `id: 'actions'` | `enableSorting: false` (explicit) |

Full file (99 lines) already read in full — reproduced relevant excerpt for the planner's exact
insertion point if a hidden column is chosen (`columns.tsx:22-29`, the `cols` array start, where a
new `{ id: 'active', ... }` entry would go, e.g. first, guarded by `enableHiding: true` and never
pushed into any header-rendering path):
```typescript
const cols: ColumnDef<Player>[] = [
  {
    id: 'photo',
    header: '',
    cell: ({ row }) => (
      <PlayerAvatar name={row.original.name} photoUrl={row.original.photoUrl} id={row.original.id} />
    ),
  },
  ...
```
If the hidden-column mechanism is chosen, note `buildColumns` is called from `PlayerTable.tsx:33`
and columns render via `BrandTable`'s own header/cell mapping (not shown here — not read, out of
this phase's touched-file list) — a hidden column needs confirmation `BrandTable` won't render a
column lacking `header`/visible state incorrectly; flagged as a risk for the planner to verify
against `BrandTable`'s source before committing to that mechanism over the wrapped-`onSortingChange`
alternative.

---

## Shared Patterns

### The seed-once ref pattern — identical at three sites

**Source:** `StatsPage.tsx:52-58` (tournaments) / `:60-66` (seasons), `CardsPage.tsx:47-53` /
`:55-61`, `PlayerTradingCard.tsx:167-173` / `:175-181`.

**Apply to:** any new seed-once effect the planner adds for D-100-05's All-Time fallback.

All three sites share this exact shape — a `useRef(false)` guard, a `useEffect` gated on
`!guard.current && list.length > 0`, and a comment naming the seed-once contract:
```typescript
const seededX = useRef(false);
useEffect(() => {
  if (!seededX.current && xs.length > 0) {
    setSelectedX(/* derived default */);
    seededX.current = true;
  }
}, [xs]);
```
`PlayerTradingCard.tsx` additionally gates each on `!isControlled` (uncontrolled-mode-only) and both
of its guards are reset together in the WR-01 effect (`:187-190`) — any new guard added there for
D-100-05 must join that same reset list.

**Divergence to preserve, not fix:** `StatsPage.tsx` already calls the shared
`defaultTournamentSelection` helper inside its seed effect; `CardsPage.tsx` and
`PlayerTradingCard.tsx` currently hand-roll `[String(tournaments[0].id)]` inline. This phase's whole
point (D-100-03) is replacing those two inline derivations with a call to the same helper — do not
also try to unify the three effects' shapes beyond that (CARD-F1 is explicitly deferred).

### Empty-list All-Time fallback — no existing analog, must be authored fresh

**Apply to:** `CardsPage.tsx` and `PlayerTradingCard.tsx`, per D-100-05.

No file in this codebase currently falls back from an empty filter-option list to a different tab.
The nearest structural precedent is the `tournaments.length > 0` conditional-render guard already
present at `PlayerTradingCard.tsx:287` and implicitly in `CardsPage.tsx`'s `tab === 'by-tournament'`
JSX branch — both already know how to render "nothing" when the list is empty; the new work is
purely: when the by-tournament arm is the *active* tab and the (loaded, non-loading) list is empty,
call `setTab('all-time')` once, without disturbing the WR-01 guard reset lifecycle. Recommend a
`useEffect` sibling to the existing seed effects, gated on the query's own `isLoading`/`isFetching`
flag (already destructured in both files) so it does not fire against a still-empty pre-fetch array.

### `POSITIONS`-style shared ordered constant — candidate shape for D-100-06's extraction

**Source:** `frontend/src/types/player.ts` (`POSITIONS` — read only for its export shape, not
reproduced in full here since it is not a touched file this phase). It is a plain exported `const`
array consumed by multiple features (`PlayerTradingCard.tsx:10` imports it directly:
`import { POSITIONS } from '@/types/player';`). If the planner extracts the option-order list into a
shared module per D-100-06, this file is the established local convention for "one small ordered
array, exported, imported across features" — no barrel file, no enum, a bare `as const` tuple or
typed array literal.

---

## No Analog Found

| File / Concern | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Pinned/grouped multi-key sort comparator for `PlayerTable.tsx` | table-config | transform | **Confirmed absent codebase-wide.** `grep -rn "sortingFns\|sortDescFirst\|compareFn\|SortingFn\|multiSort" frontend/src` returns only `MatchTable.tsx:85` and `TournamentTable.tsx:84`, both `sortDescFirst: true` — a per-column *initial-direction* option, not a grouping/pinning comparator. Nothing in this repo composes two sort keys (e.g. "active desc, then user column") or wraps `onSortingChange`/supplies a custom `sortingFn` today. The planner is choosing a mechanism (hidden column vs. wrapped `onSortingChange`) with **no in-repo precedent to copy** — this is genuinely new-to-the-codebase logic, even though the phase is framed as a correction. Recommend the wrapped-`onSortingChange` shape (compose a `SortingState` that always prepends a synthetic `{id: '__active', desc: true}`-style leading key resolved by a custom comparator inside `getSortedRowModel`'s `sortingFn`) since it avoids touching `BrandTable`'s unread header-rendering assumptions that a real hidden column risks. |
| D-100-05's empty-list → All-Time fallback effect | hook/effect | event-driven | No existing effect in this codebase changes *which tab is active* in response to a list resolving empty; existing effects only ever change *selection arrays*, never `tab` itself. Author fresh per "Shared Patterns" above. |

## Metadata

**Analog search scope:** `frontend/src/features/{stats,cards,player-detail,roster,tournament,match}/`,
`frontend/src/types/player.ts`, `backend/src/main/java/com/futbold/tournament/`.
**Files scanned/read in full or by targeted grep:** `StatsPage.tsx`, `StatsPage.test.tsx`,
`CardsPage.tsx`, `CardsPage.test.tsx`, `PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`,
`PlayerTable.tsx`, `PlayerTable.test.tsx`, `columns.tsx`, `PlayerDetailPage.tsx` (excerpt),
`MatchTable.tsx`/`TournamentTable.tsx` (grep only, for `sortDescFirst`).
**Pattern extraction date:** 2026-09-20.

## Additional findings requested by the orchestrator

1. **`defaultTournamentSelection` export/consumer status:** exported from `StatsPage.tsx:23`
   (`export function defaultTournamentSelection`), consumed today ONLY by `StatsPage.tsx` itself
   (two call sites, `:55`) and `StatsPage.test.tsx` (import + 6 test cases). Zero cross-feature
   imports exist before this phase. D-100-03 makes `CardsPage.tsx` and `PlayerTradingCard.tsx` its
   first two external consumers — confirming D-100-06's note that relocating it to a shared module
   is a live, not hypothetical, choice.

2. **TanStack Table version and `useReactTable` shape:** `@tanstack/react-table@^8.21.3`
   (`frontend/package.json`). `PlayerTable.tsx`'s call (`:35-42`) uses only `getCoreRowModel` +
   `getSortedRowModel` with a controlled `state.sorting`/`onSortingChange` pair — no
   `getFilteredRowModel`, no `getPaginationRowModel`, no custom `sortingFns` map passed to
   `useReactTable`. Both a hidden-column (`ColumnDef.sortingFn` + always-present `sorting` entry) and
   a wrapped `onSortingChange` (intercept `setSorting` to always prepend a fixed leading key, or
   post-process `table.getSortedRowModel().rows` via a custom `getSortedRowModel` factory) are
   available on this version; nothing in the current call blocks either approach.

3. **Existing multi-key/pinned sort comparator example anywhere in the codebase:** **none exists.**
   Confirmed by grep across `frontend/src` for `sortingFns`, `sortDescFirst`, `compareFn`,
   `SortingFn`, `multiSort`, and manual `pin`/sort-adjacent terms — the only two hits are the
   unrelated `sortDescFirst: true` column options in `MatchTable.tsx:85` and `TournamentTable.tsx:84`
   (initial-click direction only, not grouping/pinning). State this plainly to the planner: whichever
   mechanism D-100-08 picks is new logic authored for this phase, not a copy of an established local
   pattern — the "No Analog Found" table above is the authoritative record of that gap.
