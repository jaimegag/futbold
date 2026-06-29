# Phase 57: Player View UX & Penalty Notation - Pattern Map

**Mapped:** 2026-06-29
**Files analyzed:** 2 (both modifications to existing files)
**Analogs found:** 2 / 2

---

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---------------|------|-----------|----------------|---------------|
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | component (page) | request-response | self (refactor) + `PlayerTradingCard.tsx` for controlled state | role-match |
| `frontend/src/features/player-view/MatchHistoryTab.tsx` | component (presentational) | transform | `src/features/match/MatchTable.tsx` | exact |

---

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerDetailPage.tsx` (component, request-response)

**Nature of change:** Replace `cardView: boolean` + CreditCard icon button + uncontrolled Tabs(Stats|MatchHistory)
with a controlled Tabs toggle (`Stats | Card`, default `'card'`) plus a separate inline-collapsible
Match History section. No query/API changes.

---

#### Imports pattern — current file lines 1-20 (keep most; swap `CreditCard` for chevrons)

```tsx
// FROM: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 1-20, current)
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useCanWrite } from '@/hooks/useCanWrite';
import { playerViewApi } from '@/api/playerView';
import { playersApi } from '@/api/players';
import { ApiError } from '@/api/client';
import { PlayerViewHeader } from '@/features/player-view/PlayerViewHeader';
import { StatsTab } from '@/features/player-view/StatsTab';
import { MatchHistoryTab } from '@/features/player-view/MatchHistoryTab';
import { AppNav } from '@/components/layout/AppNav';
import { PlayerForm } from '@/features/roster/PlayerForm';
import { GetLinkDialog } from '@/features/roster/GetLinkDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { CreditCard } from 'lucide-react';    // <-- REMOVE CreditCard
import { PlayerTradingCard } from './PlayerTradingCard';
import type { Player } from '@/types/player';
```

**Replace the lucide-react import line** (remove `CreditCard`, add `ChevronDown` and `ChevronUp`):
```tsx
import { ChevronDown, ChevronUp } from 'lucide-react';
```

**Also remove `TabsContent`** from the tabs import (no longer used — content is rendered imperatively):
```tsx
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
```

**ChevronDown/Up import source:** `frontend/src/components/ui/multi-select-dropdown.tsx` line 2
```tsx
import { ChevronDown } from "lucide-react"
```
Both chevrons follow the same pattern. The Button component auto-sizes SVGs via
`[&_svg:not([class*='size-'])]:size-4` — adding `className="h-4 w-4"` is explicit
but consistent with the existing CreditCard usage at line 178 of the current file.

---

#### State shape — controlled view state (analog: `PlayerTradingCard.tsx` lines 48-53)

```tsx
// FROM: frontend/src/features/player-detail/PlayerTradingCard.tsx (lines 48-53)
// Pattern: typed string-union state for a view selector, default to one value
const [tab, setTab] = useState<Tab>('all-time');
```

**Apply to PlayerDetailPage** — replace line 33 (`const [cardView, setCardView] = useState(false)`)
with two independent state variables:
```tsx
// Two independent state variables replacing `cardView: boolean`
const [activeView, setActiveView] = useState<'stats' | 'card'>('card');   // default: card
const [isHistoryOpen, setIsHistoryOpen] = useState(false);                // default: collapsed
```

---

#### Controlled Tabs toggle — `Stats | Card` segmented strip

No existing controlled `<Tabs value={...} onValueChange={...}>` usage exists in the codebase
(current PlayerDetailPage uses `defaultValue="stats"` — uncontrolled). The Radix Tabs API
supports controlled mode via `value` + `onValueChange` on the root.

**Pattern (from tabs.tsx primitives + UI-SPEC contract):**
```tsx
// Controlled segmented toggle — drives activeView state, no TabsContent used
<Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'stats' | 'card')}>
  <TabsList>
    <TabsTrigger value="stats">Stats</TabsTrigger>
    <TabsTrigger value="card">Card</TabsTrigger>
  </TabsList>
</Tabs>
```

`TabsList` default classes (from `frontend/src/components/ui/tabs.tsx` lines 11-19):
```tsx
"inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground"
```

`TabsTrigger` active-state classes (from `tabs.tsx` lines 29-35):
```tsx
"... data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow"
```
No className overrides needed — shadcn defaults produce the segmented-pill look.

---

#### Match History outline Button — toggle with trailing chevron

**Analog:** `Button` outline pattern from `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 163-170 (current "Get Link" button):
```tsx
// FROM: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 163-170, current)
<Button
  size="sm"
  variant="outline"
  onClick={() => setGetLinkOpen(true)}
  disabled={!playerQuery.data}
>
  Get Link
</Button>
```

**Apply:** Match History button (trailing chevron, no disabled state):
```tsx
<Button size="sm" variant="outline" onClick={() => setIsHistoryOpen(v => !v)}>
  Match History
  {isHistoryOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
</Button>
```

Button's `gap-1.5` (size="sm" from `button.tsx` line 27) provides spacing between label and icon automatically.

---

#### View-controls cluster container — flex justify-between

**Analog:** existing token-layout header row from `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 220-229 (current):
```tsx
// FROM: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 220-229, current)
<div className="flex justify-end mb-4">
  <Button
    size="sm"
    variant={cardView ? "default" : "outline"}
    onClick={() => setCardView(v => !v)}
    aria-label="Toggle card view"
  >
    <CreditCard className="h-4 w-4" />
  </Button>
</div>
```

**Replace with** the shared view-controls cluster (UI-SPEC contract):
```tsx
// Shared cluster — rendered identically in both manager and token branches
<div className="flex items-center justify-between mb-4">
  {/* Left: Stats | Card segmented toggle */}
  <Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'stats' | 'card')}>
    <TabsList>
      <TabsTrigger value="stats">Stats</TabsTrigger>
      <TabsTrigger value="card">Card</TabsTrigger>
    </TabsList>
  </Tabs>
  {/* Right: Match History expand button */}
  <Button size="sm" variant="outline" onClick={() => setIsHistoryOpen(v => !v)}>
    Match History
    {isHistoryOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
  </Button>
</div>
```

---

#### Main content area — imperative conditional render

**Analog:** current `cardView` ternary from `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 182-190 (current):
```tsx
// FROM: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 182-190, current)
{cardView ? (
  <PlayerTradingCard
    playerId={playerId}
    player={statsQuery.data.player}
    showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}
  />
) : (
  tabContent
)}
```

**Replace with** — `activeView` drives Stats vs Card (no `tabContent` variable; MatchHistoryTab moves out):
```tsx
{activeView === 'card' ? (
  <PlayerTradingCard
    playerId={playerId}
    player={statsQuery.data.player}
    showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}
  />
) : (
  <StatsTab data={statsQuery.data} />
)}
```
Token layout uses the same pattern with `token={token ?? undefined}` on `PlayerTradingCard` and
no `showDeactivated` prop.

---

#### Match History collapsible section — conditional DOM render (no animation library)

**Analog:** multi-select dropdown open/close from `frontend/src/components/ui/multi-select-dropdown.tsx` lines 36, 50:
```tsx
// FROM: frontend/src/components/ui/multi-select-dropdown.tsx (lines 36, 50)
const [open, setOpen] = React.useState(false);
// ...
<Popover open={open} onOpenChange={setOpen}>
```

The codebase has no existing inline collapsible section (only Popovers/Dialogs for open/closed).
Apply the simplest possible pattern — `{isHistoryOpen && (...)}` conditional render with no animation:

```tsx
{isHistoryOpen && (
  <div className="mt-4 border-t pt-4">
    {matchQuery.isLoading && (
      <p className="text-sm text-muted-foreground">Loading...</p>
    )}
    {matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
  </div>
)}
```

**Loading/empty copy:** matches existing patterns in the current `tabContent` block (lines 121-124):
```tsx
// FROM: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 121-124, current)
{matchQuery.isLoading && (
  <p className="text-sm text-muted-foreground">Loading...</p>
)}
{matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
```

---

#### Manager header row — keep existing buttons, remove only CreditCard

**Analog:** `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 151-180 (current).
Keep `Edit` and `Get Link` buttons unchanged. Remove only the `CreditCard` `<Button>` block
(lines 172-179). The `<div className="flex gap-2">` container and its two existing buttons are untouched.

---

### `frontend/src/features/player-view/MatchHistoryTab.tsx` (component, transform)

**Nature of change:** Single targeted replacement — swap hand-rolled inline score ternary
(lines 22-26) for `formatMatchScore` imported from `@/types/match`.

---

#### Import to add

```tsx
import { formatMatchScore } from '@/types/match';
```

**Pattern source:** `frontend/src/features/match/MatchTable.tsx` line 19:
```tsx
// FROM: frontend/src/features/match/MatchTable.tsx (line 19)
import { formatMatchScore } from '@/types/match';
```

---

#### formatMatchScore call-site pattern

**Analog A — MatchTable.tsx** lines 64-70:
```tsx
// FROM: frontend/src/features/match/MatchTable.tsx (lines 64-70)
columnHelper.display({
  id: 'score',
  header: 'Score',
  cell: ({ row }) => (
    <span className="tabular-nums">{formatMatchScore(row.original)}</span>
  ),
}),
```

**Analog B — TournamentDetailPage.tsx** lines 144-145:
```tsx
// FROM: frontend/src/features/tournament/TournamentDetailPage.tsx (lines 144-145)
<td className="px-4 py-2 tabular-nums">
  {formatMatchScore(match)}
</td>
```

---

#### Before/after replacement

**Before** (current `MatchHistoryTab.tsx` lines 21-27):
```tsx
<span className={`text-sm font-semibold ${resultClass(match.result)}`}>
  {match.result ?? '—'}{' '}
  {match.goalsFor != null && match.goalsAgainst != null
    ? match.penaltyFor != null && match.penaltyAgainst != null
      ? `${match.goalsFor} (${match.penaltyFor})–${match.goalsAgainst} (${match.penaltyAgainst})`
      : `${match.goalsFor}–${match.goalsAgainst}`
    : ''}
</span>
```

**After** (target):
```tsx
<span className={`text-sm font-semibold ${resultClass(match.result)}`}>
  {match.result ?? '—'}{' '}{formatMatchScore(match)}
</span>
```

`formatMatchScore` signature (from `frontend/src/types/match.ts` lines 42-48):
```ts
export function formatMatchScore(
  m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>
): string {
  if (m.goalsFor == null || m.goalsAgainst == null) return '–';
  const pens = m.penaltyFor != null && m.penaltyAgainst != null;
  const home = `${m.goalsFor}${pens ? ` (${m.penaltyFor})` : ''}`;
  const away = `${m.goalsAgainst}${pens ? ` (${m.penaltyAgainst})` : ''}`;
  return `${home} : ${away}`;
}
```

`MatchHistoryResponse.matches` entries already have `goalsFor`, `goalsAgainst`, `penaltyFor`,
`penaltyAgainst` — exact fields the `Pick<>` requires. No data-shape changes needed.

---

## Shared Patterns

### Controlled boolean toggle with useState
**Source:** `frontend/src/components/ui/multi-select-dropdown.tsx` line 36
**Apply to:** `isHistoryOpen` state in `PlayerDetailPage.tsx`
```tsx
const [open, setOpen] = React.useState(false);
// toggled via: onClick={() => setOpen(v => !v)}
```
Use the functional updater form (`v => !v`) for the toggle callback — consistent with the
existing `setCardView(v => !v)` at line 175 of the current file.

### Button outline variant
**Source:** `frontend/src/components/ui/button.tsx` lines 16-18
**Apply to:** Match History button in both manager and token layout branches
```tsx
outline:
  "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
```
No className overrides needed — `variant="outline" size="sm"` covers the spec.

### Loading / empty-state copy
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 121-124 (current)
**Apply to:** Match History collapsible section in both layout branches
```tsx
{matchQuery.isLoading && (
  <p className="text-sm text-muted-foreground">Loading...</p>
)}
{matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| Controlled `<Tabs value onValueChange>` | UI pattern | — | No existing controlled Tabs usage in codebase; only `defaultValue` uncontrolled. Use Radix Tabs controlled API directly per UI-SPEC. |
| Inline collapsible section (expand/collapse) | UI pattern | — | No existing inline collapsible — only Popover/Dialog open patterns. Simple `{isHistoryOpen && (...)}` conditional render is the project's established minimal approach. |

---

## Metadata

**Analog search scope:** `frontend/src/` (all `.tsx`/`.ts` files)
**Files read:** `PlayerDetailPage.tsx`, `MatchHistoryTab.tsx`, `match.ts`, `tabs.tsx`,
`button.tsx`, `MatchTable.tsx`, `TournamentDetailPage.tsx`, `PlayerTradingCard.tsx`,
`multi-select-dropdown.tsx`
**Pattern extraction date:** 2026-06-29
