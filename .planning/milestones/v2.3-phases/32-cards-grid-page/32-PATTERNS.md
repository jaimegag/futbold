# Phase 32: Cards Grid Page - Pattern Map

**Mapped:** 2026-04-26
**Files analyzed:** 4 (1 new, 3 modified)
**Analogs found:** 4 / 4

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/cards/CardsPage.tsx` | page/component | request-response | `frontend/src/features/stats/StatsPage.tsx` | exact — same tab filter + season/tournament selectors + useQuery pattern |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | self (extend existing file) | n/a — read to extract current shape |
| `frontend/src/components/layout/AppNav.tsx` | layout/config | — | self (modify NAV_ITEMS array) | n/a — read to extract NAV_ITEMS shape |
| `frontend/src/App.tsx` | config/router | — | self (add one Route element) | n/a — read to extract ManagerLayout block |

---

## Pattern Assignments

### `frontend/src/features/cards/CardsPage.tsx` (new, page, request-response)

**Analog:** `frontend/src/features/stats/StatsPage.tsx`

**Imports pattern** (StatsPage lines 1-16):
```typescript
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
```

CardsPage also needs:
```typescript
import { playersApi } from '@/api/players';
import { PlayerTradingCard } from '@/features/player-detail/PlayerTradingCard';
```

**Filter state pattern** (StatsPage lines 20-39) — copy verbatim, same three state variables and same effectiveSeason/effectiveTournamentId derivation:
```typescript
const [tab, setTab] = useState<Tab>('all-time');
const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);

const { data: seasons = [] } = useQuery({
  queryKey: ['stats-seasons'],
  queryFn: statsApi.getSeasons,
});

const { data: tournaments = [] } = useQuery({
  queryKey: ['tournaments'],
  queryFn: tournamentsApi.getAll,
});

const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
const effectiveSeason = selectedSeason ?? (sortedSeasons[0] ?? null);
const effectiveTournamentId = selectedTournamentId ?? (tournaments[0]?.id ?? null);
```

**Players query** (new pattern — no analog, use playersApi + filter):
```typescript
const { data: allPlayers = [], isLoading, error } = useQuery({
  queryKey: ['players'],
  queryFn: playersApi.getAll,
});
const players = [...allPlayers]
  .filter(p => p.active)
  .sort((a, b) => a.jerseyNumber - b.jerseyNumber);
```

**Page shell layout** — from UI-SPEC, mirrors StatsPage line 72:
```tsx
<div className="px-4 py-6 md:p-6 max-w-6xl mx-auto">
  <h1 className="text-2xl font-bold mb-4">Squad Cards</h1>
  {/* sticky filter bar */}
  {/* card grid */}
</div>
```

**Sticky filter bar** — from UI-SPEC (no direct codebase analog; standard shadcn pattern):
```tsx
<div className="sticky top-0 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
  <div className="flex flex-wrap items-center gap-2">
    {/* tab buttons — see tab toggle pattern below */}
    {/* secondary selectors — see selector pattern below */}
  </div>
</div>
```

**Tab toggle pattern** (StatsPage lines 65-91) — copy button markup, adjust order to All Time / By Season / By Tournament per UI-SPEC:
```tsx
const tabs: { id: Tab; label: string }[] = [
  { id: 'all-time',        label: 'All Time' },
  { id: 'by-season',       label: 'By Season' },
  { id: 'by-tournament',   label: 'By Tournament' },
];

{tabs.map(t => (
  <button
    key={t.id}
    type="button"
    onClick={() => setTab(t.id)}
    className={
      tab === t.id
        ? 'px-4 py-2 border-b-2 border-foreground text-foreground text-sm -mb-px'
        : 'px-4 py-2 text-sm text-muted-foreground hover:text-foreground'
    }
  >
    {t.label}
  </button>
))}
```

**Season selector pattern** (StatsPage lines 94-112) — copy verbatim, adjust width to `w-full md:w-48`:
```tsx
{tab === 'by-season' && (
  <div className="w-full md:w-48">
    <Select value={effectiveSeason ?? ''} onValueChange={v => setSelectedSeason(v || null)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select season" />
      </SelectTrigger>
      <SelectContent>
        {sortedSeasons.map(s => (
          <SelectItem key={s} value={s}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)}
```

**Tournament selector pattern** (StatsPage lines 115-133) — copy verbatim, adjust width to `w-full md:w-64`:
```tsx
{tab === 'by-tournament' && (
  <div className="w-full md:w-64">
    <Select
      value={effectiveTournamentId != null ? String(effectiveTournamentId) : ''}
      onValueChange={v => setSelectedTournamentId(v ? Number(v) : null)}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select tournament" />
      </SelectTrigger>
      <SelectContent>
        {tournaments.map(t => (
          <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)}
```

**Loading/error/empty state pattern** (RosterPage lines 51-59 + UI-SPEC):
```tsx
if (isLoading) return (
  <p className="text-sm text-muted-foreground py-8 text-center">Loading cards...</p>
);
if (error) return (
  <div className="p-6 text-destructive text-sm">
    Failed to load players. Check your connection and refresh.
  </div>
);
// empty state inside the grid:
{players.length === 0 && (
  <div className="col-span-full py-16 text-center">
    <p className="text-sm font-medium text-foreground">No active players</p>
    <p className="text-sm text-muted-foreground mt-1">
      Add players to the roster and activate them to see their cards here.
    </p>
  </div>
)}
```

**Card grid + controlled card rendering** (layout from UI-SPEC, D-02/D-03):
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {players.map(player => (
    <PlayerTradingCard
      key={player.id}
      playerId={player.id}
      player={player}
      controlledTab={tab}
      controlledSeason={tab === 'by-season' ? effectiveSeason : null}
      controlledTournamentId={tab === 'by-tournament' ? effectiveTournamentId : null}
    />
  ))}
</div>
```

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modify, component, request-response)

**Current file:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` (282 lines — read in full above)

**Current props interface** (lines 15-20):
```typescript
interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
  token?: string;
}
```

**Extended props interface** — add three optional controlled props:
```typescript
interface PlayerTradingCardProps {
  playerId: number;
  player: { id: number; name: string; jerseyNumber: number; photoUrl: string | null };
  token?: string;
  /** When provided, card uses this tab value and hides its own tab Select */
  controlledTab?: Tab;
  /** When provided alongside controlledTab='by-season', card uses this season */
  controlledSeason?: string | null;
  /** When provided alongside controlledTab='by-tournament', card uses this tournament id */
  controlledTournamentId?: number | null;
}
```

**Current self-managed state** (lines 30-32) — keep as-is; override with controlled props when present:
```typescript
const [tab, setTab] = useState<Tab>('all-time');
const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
```

**Controlled-vs-self-managed resolution** — insert after state declarations, before effectiveSeason derivation:
```typescript
const isControlled = controlledTab !== undefined;
const activeTab = isControlled ? controlledTab : tab;
```

Then replace `tab` references in effectiveSeason/effectiveTournamentId and filterParams with `activeTab`. Replace `selectedSeason`/`selectedTournamentId` references in effectiveX with:
```typescript
const effectiveSeason = isControlled
  ? (controlledSeason ?? (sortedSeasons[0] ?? null))
  : (selectedSeason ?? (sortedSeasons[0] ?? null));
const effectiveTournamentId = isControlled
  ? (controlledTournamentId ?? (tournaments[0]?.id ?? null))
  : (selectedTournamentId ?? (tournaments[0]?.id ?? null));
```

Also update the queryKey to include `isControlled` variant so page-controlled cards and self-managed cards do not share a stale key:
```typescript
queryKey: ['player-detail', 'card-stats', playerId, activeTab, effectiveTournamentId, effectiveSeason],
```

**Stats selector row** (lines 87-116) — wrap entire block in `{!isControlled && ( ... )}` to hide it in grid mode:
```tsx
{/* Stats selector row — hidden when filter is controlled externally (grid mode) */}
{!isControlled && (
  <div className="flex items-center gap-2 mb-4 max-w-xs mx-auto">
    {/* ... existing Select markup unchanged ... */}
  </div>
)}
```

**Card container** (line 120) — in grid mode, the outer `<div className="flex flex-col items-center">` wrapper still wraps the card; the card itself already has `w-full max-w-xs mx-auto`. When rendered from CardsPage, the parent grid cell constrains width, so `max-w-xs` must be removed in controlled mode. Add:
```tsx
<div
  className={`w-full mx-auto rounded-2xl overflow-hidden border-4 border-red-900 shadow-2xl aspect-[3/4] flex flex-col text-white p-3 ${isControlled ? '' : 'max-w-xs'}`}
  style={{ backgroundImage: ... }}
>
```

---

### `frontend/src/components/layout/AppNav.tsx` (modify, layout/config)

**Current NAV_ITEMS** (lines 23-29):
```typescript
const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/import', label: 'Import' },
] as const;
```

**Target NAV_ITEMS** — insert Cards after Stats (D-04 locked):
```typescript
const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/cards', label: 'Cards' },
  { to: '/import', label: 'Import' },
] as const;
```

No other changes. Both desktop nav (lines 52-66) and mobile drawer nav (lines 106-121) consume `NAV_ITEMS` by map — both surfaces update automatically.

---

### `frontend/src/App.tsx` (modify, router/config)

**Current ManagerLayout protected block** (lines 34-43):
```tsx
<Route element={<ProtectedRoute><ManagerLayout /></ProtectedRoute>}>
  <Route path="/" element={<Navigate to="/roster" replace />} />
  <Route path="/roster" element={<RosterPage />} />
  <Route path="/tournaments" element={<TournamentPage />} />
  <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
  <Route path="/matches" element={<MatchesPage />} />
  <Route path="/matches/:id" element={<MatchDetailPage />} />
  <Route path="/stats" element={<StatsPage />} />
  <Route path="/import" element={<ImportPage />} />
</Route>
```

**Target** — add one Route and one import:
```tsx
// add import at top:
import { CardsPage } from './features/cards/CardsPage';

// add inside ManagerLayout block, after StatsPage route:
<Route path="/cards" element={<CardsPage />} />
```

Pattern for the import line: follow existing import style (lines 11-13) — named export, path relative to App.tsx root, feature folder matches route segment name.

---

## Shared Patterns

### Query key reuse (cache sharing)
**Source:** `frontend/src/features/stats/StatsPage.tsx` lines 27-35 and `frontend/src/features/player-detail/PlayerTradingCard.tsx` lines 34-42
**Apply to:** `CardsPage.tsx`

Both StatsPage and PlayerTradingCard already use `['stats-seasons']` and `['tournaments']` as query keys. CardsPage must use the same keys — TanStack Query serves cached data instantly on navigation to `/cards` when the user has visited Stats or a player detail page in the same session.

```typescript
// Reuse exactly these keys — do not invent new ones
queryKey: ['stats-seasons']
queryKey: ['tournaments']
queryKey: ['players']  // already used by RosterPage
```

### Tab type alias
**Source:** `frontend/src/features/stats/StatsPage.tsx` line 17 and `frontend/src/features/player-detail/PlayerTradingCard.tsx` line 22
**Apply to:** `CardsPage.tsx`, `PlayerTradingCard.tsx` (already there)

```typescript
type Tab = 'all-time' | 'by-season' | 'by-tournament';
```

Both files define this locally. CardsPage should define it locally too (no shared module needed for a 3-value union).

### Loading/error state text structure
**Source:** `frontend/src/features/roster/RosterPage.tsx` lines 51-60
**Apply to:** `CardsPage.tsx`

```tsx
if (isLoading) return (
  <div className="p-6 text-muted-foreground">Loading roster...</div>  // adapt text
);
if (error) return (
  <div className="p-6 text-destructive">...</div>
);
```

### shadcn Select usage
**Source:** `frontend/src/features/stats/StatsPage.tsx` lines 94-133
**Apply to:** `CardsPage.tsx` secondary selectors

Always destructure all five shadcn Select parts: `Select, SelectContent, SelectItem, SelectTrigger, SelectValue`. Use `placeholder` on `SelectValue`, not as a disabled `SelectItem`.

---

## No Analog Found

All files have close analogs. No entries.

---

## Metadata

**Analog search scope:** `frontend/src/features/`, `frontend/src/components/`, `frontend/src/api/`
**Files read:** PlayerTradingCard.tsx, AppNav.tsx, App.tsx, StatsPage.tsx, players.ts (5 source files)
**Pattern extraction date:** 2026-04-26
