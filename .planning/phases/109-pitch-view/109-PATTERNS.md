# Phase 109: Pitch View - Pattern Map

**Mapped:** 2026-09-26
**Files analyzed:** 6 (+ 3 existing test files to extend)
**Analogs found:** 6 / 6

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` (modify) | component (page) | request-response (lifts filter, drives 3 child views) | `frontend/src/features/cards/CardsPage.tsx` | exact (filter-lifting pattern) |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modify) | component | request-response (controlled/uncontrolled dual mode) | itself, pre-change (remove uncontrolled filter row, become always-controlled from the page) | exact (self) |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` (modify — extract/export a single-player pitch renderer) | component | transform (data → pitch dots) | itself — `PitchView` (lines 184-270) | exact |
| `frontend/src/features/player-view/StatsTab.tsx` (modify — accept filtered `StatsResponse` instead of only the page's unfiltered one) | component | request-response | itself, pre-change (already takes a `StatsResponse` prop — no new analog needed, this is additive) | exact (self) |
| `frontend/src/lib/statsFilterOptions.ts` (no change expected — reused as-is) | utility/hook | transform | itself (already the shared hook `PlayerTradingCard.tsx`/`CardsPage.tsx` both consume) | exact |
| `frontend/src/lib/queryKeys.ts` (modify — possibly add a `players.pitchStats`/reuse `cardStats`) | config (key factory) | transform | `queryKeys.players.cardStats` (lines 44-59) | exact |

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerDetailPage.tsx` (component, request-response)

**Analog:** `frontend/src/features/cards/CardsPage.tsx` — this is the ONLY existing place in the
codebase that lifts `useStatsFilterDefaults` to a parent and drives `PlayerTradingCard` in
controlled mode. `PlayerDetailPage.tsx` itself is also its own analog for the `activeView`
tri-state toggle and the manager/token dual-layout split — extend both existing branches
identically per D-03.

**Imports pattern** (CardsPage.tsx lines 1-9):
```typescript
import { useQuery } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { PlayerTradingCard } from '@/features/player-detail/PlayerTradingCard';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { PageShell } from '@/components/layout/PageShell';
import { queryKeys } from '@/lib/queryKeys';
import { STATS_FILTER_OPTIONS, useStatsFilterDefaults } from '@/lib/statsFilterOptions';
```
`PlayerDetailPage.tsx` will additionally need `import { STATS_FILTER_OPTIONS, useStatsFilterDefaults } from '@/lib/statsFilterOptions'` and the `Select`/`MultiSelectDropdown` imports `PlayerTradingCard.tsx` currently owns (see below — those move up a level per D-03).

**Filter-lifting pattern (D-01, D-03)** — CardsPage.tsx lines 22-51:
```typescript
const {
  tab,
  setTab,
  selectedSeasons,
  setSelectedSeasons,
  selectedTournamentIds,
  setSelectedTournamentIds,
  sortedSeasons,
} = useStatsFilterDefaults({ tournaments, seasons, tournamentsSuccess });

const isEmptySelection =
  (tab === 'by-tournament' && selectedTournamentIds.length === 0) ||
  (tab === 'by-season' && selectedSeasons.length === 0);
```
Adapt for `PlayerDetailPage.tsx` by ALSO passing `resetKey` — copy PlayerTradingCard.tsx's own
resetKey convention verbatim (line 160, `${token ?? 'manager'}:${playerId}`) since the page is now
the seeding owner, and the reset behaviour (D-01's "switching views preserves the pick" only holds
because the page seeds once per player/token, exactly as the card did before).

**Filter-options fetch pattern (token vs manager split, D-05)** — copy PlayerTradingCard.tsx lines
141-155 (the `seasons`/`tournaments` queries) UP into `PlayerDetailPage.tsx` verbatim, keyed the
same way:
```typescript
const { data: seasons = [] } = useQuery({
  queryKey: token ? queryKeys.players.viewSeasons(token) : queryKeys.stats.seasons(),
  queryFn: () => (token ? playerViewApi.getSeasons(token) : statsApi.getSeasons()),
});

const { data: tournaments = [], isSuccess: tournamentsSuccess } = useQuery({
  queryKey: token
    ? queryKeys.players.viewTournaments(token)
    : queryKeys.players.viewTournamentsManager(playerId),
  queryFn: () => (token ? playerViewApi.getTournaments(token) : playerViewApi.getManagerTournaments(playerId)),
});
```
(Drop the `enabled: !isControlled` gate — the page is now the only place that ever runs these
queries; `isControlled` no longer applies here.)

**Filter row markup (D-02)** — copy verbatim from PlayerTradingCard.tsx lines 253-288 (the
`!isControlled` Select + MultiSelectDropdown block), minus the `!isControlled` wrapper condition
(the page always renders it, once):
```tsx
<div className="flex items-center gap-2 mb-4 max-w-[357px] mx-auto">
  <Select value={tab} onValueChange={(v) => setTab(v as StatsFilterTab)}>
    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
    <SelectContent>
      {STATS_FILTER_OPTIONS.map(o => (
        <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
      ))}
    </SelectContent>
  </Select>
  {tab === 'by-season' && sortedSeasons.length > 0 && (
    <div className="flex-1 min-w-0">
      <MultiSelectDropdown
        fieldLabel="Season"
        options={sortedSeasons.map(s => ({ value: s, label: s }))}
        selected={selectedSeasons}
        onChange={setSelectedSeasons}
        triggerClassName="w-full"
        maxHeight={200}
      />
    </div>
  )}
  {tab === 'by-tournament' && tournaments.length > 0 && (
    <div className="flex-1 min-w-0">
      <MultiSelectDropdown
        fieldLabel="Tournament"
        options={tournaments.map(t => ({ value: String(t.id), label: t.name }))}
        selected={selectedTournamentIds}
        onChange={setSelectedTournamentIds}
        triggerClassName="w-full"
        maxHeight={200}
      />
    </div>
  )}
</div>
```
Place this directly under `viewControls` per D-03, in BOTH the manager and token return branches
(PlayerDetailPage.tsx lines 209 and 251 today — the two `{viewControls}` call sites).

**Toggle pattern (extend to 3 values, D-13)** — PlayerDetailPage.tsx lines 130-147, `activeView`
tri-state:
```typescript
const [activeView, setActiveView] = useState<'stats' | 'card' | 'pitch'>('card');
// ...
<Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'stats' | 'card' | 'pitch')}>
  <TabsList>
    <TabsTrigger value="stats">Stats</TabsTrigger>
    <TabsTrigger value="card">Card</TabsTrigger>
    <TabsTrigger value="pitch">Pitch</TabsTrigger>
  </TabsList>
</Tabs>
```

**Branch pattern (extend both layouts' ternary to a 3-way switch)** — today's two identical
`{activeView === 'card' ? <PlayerTradingCard .../> : <StatsTab .../>}` blocks (lines 210-218 and
252-260) become 3-way. Keep `PlayerTradingCard` receiving `controlledTab`/`controlledSeasons`/
`controlledTournamentIds` exactly as `CardsPage.tsx` line 156-158 does it:
```tsx
controlledTab={tab}
controlledSeasons={tab === 'by-season' ? selectedSeasons : []}
controlledTournamentIds={tab === 'by-tournament' ? selectedTournamentIds : []}
```

**Filtered stats query for Pitch + Stats (D-04, Claude's Discretion)** — reuse
`queryKeys.players.cardStats(...)` (the same key `PlayerTradingCard.tsx` line 204 builds) so
switching Card ↔ Stats ↔ Pitch never issues duplicate fetches for the same filter selection —
React Query's cache dedupes by key automatically. Fetch it once at the page level with the SAME
`filterParams`/`isEmptySelection` shape PlayerTradingCard.tsx lines 189-216 already use, and hand
the resulting `StatsResponse` down to `StatsTab` (replacing the unfiltered `statsQuery.data`) and
to the new Pitch branch (via `.positionBreakdown`).

**Loading-keeps-previous-result pattern (D-12)** — no existing analog uses `placeholderData:
keepPreviousData` in this codebase; this is new. Reference from `@tanstack/react-query` v5's own
`keepPreviousData` (already a project dependency — see `package.json`), applied to the page-level
filtered-stats `useQuery`, e.g. `placeholderData: (prev) => prev` — RESEARCH.md was skipped so use
the query's own `isFetching` (mirroring `PlayerTradingCard.tsx` line 487's `isFetching && !isLoading`
dim treatment) to apply an `opacity-50` class during a background refetch, exactly as the card does
for its frosted stats panel.

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** itself, before this phase. The change is SUBTRACTIVE: once `PlayerDetailPage.tsx`
always renders it controlled, delete the uncontrolled branch (D-03: "the card no longer draws its
own row on this page"). Concretely:
- Lines 253-288 (the `!isControlled` filter-row JSX) — delete once `PlayerDetailPage.tsx` is the
  sole caller passing `controlledTab` always. **Caution:** `CardsPage.tsx` also renders this
  component controlled today and never uncontrolled either — confirm no remaining caller passes
  `controlledTab={undefined}` before deleting the uncontrolled path outright (if `/cards` is the
  only other consumer and it's already always-controlled, the `isControlled` branching, the
  `seasons`/`tournaments` queries at lines 143-155, and `useStatsFilterDefaults` call at lines
  162-176 all become dead code removable from this file).
- Everything else (export button, card shell, stat panel, `hasNoStats`, `filterParams`,
  `cardStats` query at lines 203-216) is UNCHANGED — Pitch and Stats read from the page's own copy
  of this same query, they do not call into the card.

---

### `frontend/src/features/stats/PositionBreakdownTable.tsx` (component, transform) — extraction target

**Analog:** itself — `PitchView` (lines 184-270) already renders exactly the single-pitch-card
markup this phase needs, looped over `data: PlayerPositionBreakdown[]`. Per D-09, do not
re-implement — extract/export a single-player variant.

**Core pattern to extract (per-player pitch card body)** — PitchView lines 202-266, the `<div
key={player.playerId} className="bg-white border rounded-lg p-3">...</div>` block, is the exact
markup Phase 109's `SinglePlayerPitch` (Claude's Discretion naming) reuses. The coordinate/colour
primitives it depends on, all already exported-adjacent in this file:
```typescript
// PITCH coordinates (lines 12-29), isPitchPosition (31-33), dotFill (67-70),
// DOT_ALPHA = 0.55 (86), phonePitchSizing + PHONE_PITCH_SIZING (already exported, 136-158),
// useIsPhoneViewport (165-178)
```
D-07 (drop the player-name line) means the extracted component should NOT render the
`<div className="truncate block min-w-0 ...">{player.playerName}</div>` line (lines 204-206) — only
the summary line (lines 207-213) and the pitch box (lines 214-264). D-07 explicitly says KEEP the
summary line:
```tsx
<div className="text-[11px] text-muted-foreground mb-1.5">
  {topEntry
    ? valueMode === 'pct-min'
      ? `${topEntry.position} · ${topEntry.pct.toFixed(0)}% · ${topEntry.minutes}′ / ${totalMins}′`
      : `${topEntry.position} · ${topEntry.pct.toFixed(0)}%`
    : ''}
</div>
```

**Adapting `PositionMinute[]` → `PlayerPositionBreakdown` (Claude's Discretion)** — `StatsResponse`
carries `positionBreakdown: PositionMinute[]` (flat array, `frontend/src/types/stats.ts` /
`frontend/src/api/playerView.ts` line 99), whereas `PitchView`/`SinglePlayerPitch` takes
`PlayerPositionBreakdown` (`{ playerId, playerName, positionMinutes: {position,minutes}[] }`, see
`frontend/src/types/stats.ts`). Wrap at the call site in `PlayerDetailPage.tsx`:
```typescript
const positionBreakdown: PlayerPositionBreakdown = {
  playerId,
  playerName: player.name,
  positionMinutes: pitchStats?.positionBreakdown ?? [],
};
```
(`playerName` is unused by the single-player renderer once D-07 drops the name line, but keep the
field populated for type-shape compatibility with `PlayerPositionBreakdown`.)

**357px cap (D-06)** — PitchView's own card wrapper has no width cap (it flows in the grid);
`SinglePlayerPitch`'s host wrapper in `PlayerDetailPage.tsx` must apply the SAME `max-w-[357px]
mx-auto` convention `PlayerTradingCard.tsx`'s card shell uses (`width: '357px'`, line 295) and
`CardsPage.tsx`'s grid cell uses (`className="mx-auto w-full max-w-[357px]"`, line 152).

**Value-mode switch (D-08)** — copy the segmented-button pair verbatim from
`PositionBreakdownTable.tsx` lines 316-333 (`%` / `% + min` buttons using `segButtonClass`/
`SEG_BUTTON_BASE`/`SEG_BUTTON_ACTIVE`/`SEG_BUTTON_INACTIVE`, lines 100-106) — these are internal to
this file; if the extraction moves `SinglePlayerPitch` to its own module, re-export or duplicate
these small class-string constants (they are not currently exported).

**No-data / no-selection states (D-10, D-11)** — no direct analog for "muted message same width as
the pitch" exists in `PositionBreakdownTable.tsx` (its top-level `if (data.length === 0) return
null;` at line 276 is a silent no-render, NOT a muted message). Model the two new copy states after
`CardsPage.tsx`'s own empty-selection block (lines 136-142, same visual language — muted
centered text) and `PlayerTradingCard.tsx`'s `hasNoStats` muted-line pattern (lines 579-595,
`"No stats for this selection"` at `opacity-30`/`rgba(255,255,255,0.38)` treatment) for tone, but
render as plain muted text in the page's light theme (not the card's dark frosted panel):
```tsx
<div className="w-full max-w-[357px] mx-auto py-8 text-center">
  <p className="text-sm text-muted-foreground">No position minutes for this selection.</p>
</div>
```
Distinguish D-10 (valid filter, zero minutes) from D-11 (nothing selected) using the SAME
`isEmptySelection` boolean `PlayerTradingCard.tsx` computes (lines 189-191) — D-11 is
`isEmptySelection === true` (no fetch fires), D-10 is `isEmptySelection === false &&
positionMinutes.length === 0` after the fetch resolves.

---

### `frontend/src/features/player-view/StatsTab.tsx` (component, request-response)

**Analog:** itself — no code change to its own body is strictly required (D-04: "renders from the
same filtered stats response... `StatsTab` already takes"). It already accepts `data: StatsResponse`
as a prop (line 5) and is fully presentational — the only change is at the CALL SITE in
`PlayerDetailPage.tsx`, which must pass the page's new filtered stats query result instead of the
unfiltered `statsQuery.data`:
```tsx
// Before (PlayerDetailPage.tsx line 217 / 259):
<StatsTab data={statsQuery.data} />
// After (D-04):
<StatsTab data={filteredStats} />
```
Where `filteredStats` is the page-level filtered query result (see PlayerDetailPage.tsx pattern
above). If `filteredStats` is `undefined` while `isEmptySelection` is true, mirror the card's `—`
placeholder convention (Claude's Discretion) — `StatsTab` currently has no zero/dash-state handling
at all (it assumes `data` is always a resolved `StatsResponse`), so either (a) pass it a synthetic
all-`0`/em-dash-suppressing shape, or (b) gate rendering of `<StatsTab>` itself behind
`!isEmptySelection` in `PlayerDetailPage.tsx` and render the same D-11 "nothing selected" message
in its place. Recommend (b) — it needs no change to `StatsTab.tsx` itself and reuses the exact
message component built for Pitch's D-11 state.

---

### `frontend/src/lib/queryKeys.ts` (config, transform)

**Analog:** itself — `queryKeys.players.cardStats` (lines 37-59). No new key is required if the
page-level filtered-stats query reuses this exact key (Claude's Discretion recommendation above —
"prefer whichever avoids duplicate fetches"). If a plan instead chooses a page-owned query
separate from the card's own internal one, name it following the SAME structural convention (this
factory's own doc comment at lines 1-12 requires every key to route through this module — no raw
array literals):
```typescript
cardStats: (
  playerId: number,
  token: string | undefined,
  activeTab: Tab,
  tournamentIds: readonly string[],
  seasons: readonly string[]
) =>
  [
    'player-detail',
    'card-stats',
    playerId,
    token ?? 'manager',
    activeTab,
    ...(activeTab === 'by-tournament' ? [...tournamentIds].sort() : []),
    ...(activeTab === 'by-season' ? [...seasons].sort() : []),
  ] as const,
```
**Pinned by a test** — the comment directly above this key (lines 41-43) says it is "Pinned by
`PlayerTradingCard.test.tsx` — do not reorder or the test goes red." Reusing it as-is (recommended)
carries zero risk to that pin; inventing a new key does not touch it either, but duplicating the
sort/tab-gating logic elsewhere risks the exact drift class this file's own D-01 doc comment
(lines 1-12) exists to prevent.

---

## Shared Patterns

### Filter-lifting via `useStatsFilterDefaults`
**Source:** `frontend/src/lib/statsFilterOptions.ts` (whole file, esp. lines 63-151)
**Apply to:** `PlayerDetailPage.tsx` (new caller, replacing `PlayerTradingCard.tsx`'s internal
call). No changes needed to this hook itself — it already supports an external `resetKey` and
`enabled` flag which is exactly what a page-level lift needs. Reuse the SAME `resetKey` convention
(`${token ?? 'manager'}:${playerId}`) `PlayerTradingCard.tsx` line 160 established, so defaults
re-seed identically to today's behavior when the player/token context changes.

### Controlled-component driving (card as a pure view over parent state)
**Source:** `frontend/src/features/cards/CardsPage.tsx` lines 151-160
**Apply to:** `PlayerDetailPage.tsx`'s three view branches (Card/Stats/Pitch) — all three now read
from state the PAGE owns, not state any child owns. This is the direct precedent for "lift state up,
render children as pure functions of it."

### Token vs manager endpoint split
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` lines 141-155 (options) and
203-216 (stats)
**Apply to:** `PlayerDetailPage.tsx`'s new page-level seasons/tournaments/filtered-stats queries —
copy the `token ? playerViewApi.X(token) : (playersApi|playerViewApi).getManagerX(...)` branching
verbatim; this is what keeps token viewers off manager-only endpoints (D-05, SC-3).

### Dimmed-during-refetch, no spinner flash
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` lines 485-487
(`className={isFetching && !isLoading ? 'opacity-50' : ''}`)
**Apply to:** Pitch view and Stats view during D-12's "keep showing previous result, dimmed, no
spinner flash" requirement — same `isFetching && !isLoading` boolean, applied to the page-level
filtered-stats query, wrapping whichever of Pitch/Stats is currently displayed.

### Empty-selection vs no-data distinction
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` lines 189-227
(`isEmptySelection` at 189-191, `hasNoStats` at 221-227) and
`frontend/src/features/cards/CardsPage.tsx` lines 49-51, 136-149 (same `isEmptySelection` boolean,
rendered as a full-panel muted message rather than dashes)
**Apply to:** Pitch (D-10 "no minutes" vs D-11 "nothing selected") and Stats (D-11's `—` values,
already the card's own convention at lines 508/524/534) — reuse both booleans verbatim; do not
invent new predicates.

## No Analog Found

None. Every file in scope has a same-role, same/adjacent-data-flow analog already in the codebase
(the 357px-capped single-player pitch card is the one net-new visual composition, but it is a
direct sub-extraction of `PitchView`'s existing per-player card, not new logic).

## Metadata

**Analog search scope:** `frontend/src/features/player-detail/`, `frontend/src/features/stats/`,
`frontend/src/features/cards/`, `frontend/src/features/player-view/`, `frontend/src/lib/`
**Files scanned:** `PlayerDetailPage.tsx`, `PlayerDetailPage.test.tsx`, `PlayerTradingCard.tsx`,
`PlayerTradingCard.test.tsx`, `PositionBreakdownTable.tsx`, `PositionBreakdownTable.test.tsx`,
`CardsPage.tsx`, `StatsTab.tsx`, `statsFilterOptions.ts`, `queryKeys.ts`,
`frontend/src/types/stats.ts`, `frontend/src/api/playerView.ts`
**Pattern extraction date:** 2026-09-26

## Test Pattern Notes (for plans touching `*.test.tsx`)

### `PlayerDetailPage.test.tsx` — mocking conventions to extend, not replace
Current mocks (lines 10-52) already stub `playerViewApi.getSeasons`/`getTournaments` (resolving
`[]`) and `statsApi.getSeasons`/`getPositionBreakdown` and `tournamentsApi.getAll` — these were
pre-wired for a card-driven filter and now become the PAGE's own filter-option queries. No new
mock modules are needed, only new mock return values per test (e.g. non-empty tournaments/seasons
to exercise the Pitch toggle). The `renderPage()` helper (lines 99-108) seeds
`client.setQueryData(['stats-seasons'], [])` / `['tournaments'], []` directly by raw key — note
this bypasses `queryKeys.stats.seasons()`/`queryKeys.tournaments.all` (which resolve to those exact
arrays today per D-02 of `queryKeys.ts`) — keep using the raw literal here only if it still matches
those factory outputs; do not let it drift from the factory per this file's own no-raw-key-literals
rule if a plan touches this helper.

`makeStats()` (lines 65-74) already returns `positionBreakdown: []` — a Pitch-view test needs a
variant returning non-empty `positionBreakdown: [{ position: 'CM', minutes: 60 }]` to exercise D-10
vs the "has data" path, and an `isEmptySelection`-forcing variant (empty tournaments AND empty
seasons AND `tab: 'by-tournament'`) to exercise D-11 — reuse `makeStats()` as the base and spread
overrides, matching the existing `makeHistory()` sibling factory style.

The existing Radix-Tabs activation dance (lines 141-153: `pointerDown` → `mouseDown` → `click`,
then `waitFor` on `data-state`) is the exact sequence a new "clicking the Pitch toggle switches the
active view to Pitch" test must reuse verbatim — jsdom's Radix Tabs only activates on the full
pointer-down/mouse-down/click sequence, not `click` alone.

### `PositionBreakdownTable.test.tsx` — Pitch exercising pattern
Every Pitch-mode test in this file follows the same 3-step shape: (1) build
`PlayerPositionBreakdown[]` via the local `makeBreakdown(playerId, playerName, positionMinutes)`
factory (lines 24-37), (2) `render(<PositionBreakdownTable data={data} />)`, (3)
`fireEvent.click(screen.getByText('Pitch'))` to switch into pitch mode before asserting (e.g. line
93, 118, 174, 203, 243...). A new `SinglePlayerPitch`-specific test file should reuse
`makeBreakdown` (import it, or duplicate the one-liner) rather than hand-building the
`PlayerPositionBreakdown` shape inline. The `mockMatchMedia(matches: boolean)` helper (lines 9-22)
is the required pattern for any phone-viewport-gated assertion (STAT-17) — `window.matchMedia` has
no jsdom implementation, so every phone-sizing test in this file stubs it exactly this way before
rendering.

Test C (lines 84-106) is the load-bearing template for asserting D-07's "no player-name line" and
any new "non-flex, non-button" structural checks this phase adds to the extracted single-player
component — assert tag identity and `closest()` ancestry FIRST, class-list presence only as
confirmation (per CLAUDE.md "UI Components" — this is the file that pattern originated in).
