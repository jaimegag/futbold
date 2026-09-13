# Phase 94: Matches View Rework - Pattern Map

**Mapped:** 2026-09-12
**Files analyzed:** 4 (3 modified, 1 shared-component tweak)
**Analogs found:** 4 / 4

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|---------------|
| `frontend/src/features/match/MatchesPage.tsx` | component (page) | CRUD + client-side filter/join | `frontend/src/features/stats/StatsPage.tsx` | exact (same filter-row + two-`MultiSelectDropdown` + empty-selection-block shape) |
| `frontend/src/features/match/MatchTable.tsx` (lines ~174, ~198 `navigate` calls) | component (dumb table/list renderer) | request-response (navigation) | itself, pre-existing `navigate(...,{state:{from: location.pathname}})` call | exact — mechanical one-line change per call site |
| `frontend/src/features/match/MatchDetailPage.tsx` (`resolveBackTarget`, ~line 89) | utility (pure function) | transform | itself, pre-existing function | exact — extend existing logic, don't replace |
| `frontend/src/components/ui/multi-select-dropdown.tsx` (trigger `<span>`) | component (shared UI primitive) | request-response (UI) | itself | exact — one-class truncation fix |
| `frontend/src/features/match/MatchTable.test.tsx` (assertions ~lines 309,402,420,446-447,464,481,667) | test | request-response | itself | exact — update pinned `from:` state assertions |

## Pattern Assignments

### `frontend/src/features/match/MatchesPage.tsx` (page component, CRUD + filter/join)

**Analog:** `frontend/src/features/stats/StatsPage.tsx`

**Current MatchesPage (baseline to modify), full file** (`frontend/src/features/match/MatchesPage.tsx`):
```tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
import { MatchTable } from './MatchTable';
import { MatchForm } from './MatchForm';
import { useDeleteMatch } from './useMatchMutations';
import { matchesApi } from '@/api/matches';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import type { Match } from '@/types/match';

export function MatchesPage() {
  const canWrite = useCanWrite();
  const [formOpen, setFormOpen] = useState(false);

  const { data: matches = [], isLoading, error } = useQuery({
    queryKey: queryKeys.matches.all,
    queryFn: matchesApi.getAll,
  });
  // ... deleteMatch, handleDelete, handleCloseForm, isLoading/error early-returns
  // ... PageShell with subtitle={`${matches.length} match...`}, MatchTable, MatchForm
}
```

**Imports pattern to extend (StatsPage lines 1-12)**:
```tsx
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tournamentsApi } from '@/api/tournaments';
import { queryKeys } from '@/lib/queryKeys';
import { PageShell } from '@/components/layout/PageShell';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { Label } from '@/components/ui/label';
import type { Tournament } from '@/types/tournament';
```
`MatchesPage` needs `useSearchParams`/`useNavigate` too — see D-10/D-13 note below (no direct
write-analog in this codebase; only read-only `useSearchParams` precedent exists in
`TournamentPage.tsx`/`TournamentDetailPage.tsx`/`PlayerDetailPage.tsx`, none of which call
`setSearchParams`. Use the plain `react-router-dom` `useSearchParams()` pair directly — this is
the first write use of it in this repo, so there is no in-repo analog to copy for the write side).

**Newest-season sort — copy verbatim (D-08, `StatsPage.tsx:48`)**:
```tsx
const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
```

**Seed-once-on-load pattern (StatsPage lines 49-63)** — same shape applies to seeding the default
season from the URL/newest-season rule (D-05/D-09/D-13):
```tsx
const seededSeasons = useRef(false);
useEffect(() => {
  if (!seededSeasons.current && sortedSeasons.length > 0) {
    setSelectedSeasons([sortedSeasons[0]]);
    seededSeasons.current = true;
  }
}, [sortedSeasons]);
```
Note: MatchesPage's version must additionally respect D-13 (`?season=all` = explicit everything,
bare `/matches` = default) and D-09 (no season data at all → fall back to unscoped, no filter row
per UI-SPEC "Degraded state"), so the seeding effect's condition is not a literal copy — the
*shape* (ref-guarded one-time effect keyed on the async-loaded option list) is what to copy.

**Two-selector layout pattern (StatsPage lines 128-149, adapted per UI-SPEC "Filter Layout")**:
```tsx
{tab === 'by-season' && (
  <div className="mb-4 w-full md:w-48">
    <MultiSelectDropdown
      options={sortedSeasons.map(s => ({ value: s, label: s }))}
      selected={selectedSeasons}
      onChange={setSelectedSeasons}
      triggerClassName="w-full"
      maxHeight={240}
    />
  </div>
)}
```
UI-SPEC's locked markup for this phase (both filters always visible, own row, `Label` captions,
`placeholder="All seasons"` / `"All tournaments"`) is in `94-UI-SPEC.md` § "Filter Layout &
Behavior" #1 — copy that exact JSX block, not StatsPage's tab-gated version.

**Empty-selection / empty-filtered-result block (StatsPage lines 151-160) — analog for D-17**:
```tsx
{isEmptySelection ? (
  <div className="py-8 text-center">
    <p className="text-sm font-medium text-foreground">No filter selected</p>
    <p className="text-sm text-muted-foreground mt-1">
      Select one or more tournaments (or seasons) above to see stats.
    </p>
  </div>
) : aggregateError ? (
  ...
```
`MatchesPage`'s equivalent (per UI-SPEC Copywriting Contract) swaps the copy and the trigger
condition (`isFilteredEmpty` = filters select zero rows, not "nothing selected" — semantics
inverted per D-02/D-09, see UI-SPEC §3):
```tsx
{isFilteredEmpty ? (
  <div className="py-8 text-center">
    <p className="text-sm font-medium text-foreground">No matches match these filters</p>
    <p className="text-sm text-muted-foreground mt-1">
      Matches exist — try a different Season or Tournament, or clear a filter above to widen the view.
    </p>
  </div>
) : (
  <MatchTable matches={filteredMatches} canWrite={canWrite} onDelete={handleDelete} />
)}
```

**Loading/error early-return pattern — copy verbatim from current `MatchesPage.tsx` (unchanged
copy, per Copywriting Contract)**:
```tsx
if (isLoading) {
  return (
    <PageShell maxWidth="max-w-6xl">
      <div className="text-muted-foreground">Loading matches...</div>
    </PageShell>
  );
}
if (error) {
  return (
    <PageShell maxWidth="max-w-6xl">
      <div className="text-destructive">
        Failed to load matches. Is the backend running?
      </div>
    </PageShell>
  );
}
```
Note UI-SPEC §4: only the `matches` query failing triggers this; a failed `tournaments` query
must NOT hit this branch (degrades to unscoped list, filter row hidden) — this is new logic with
no existing analog, follow UI-SPEC §4 literally.

**Second query for the D-06 join — pattern from StatsPage lines 39-42**:
```tsx
const { data: tournaments = [] } = useQuery({
  queryKey: queryKeys.tournaments.all,
  queryFn: tournamentsApi.getAll,
});
```

---

### `frontend/src/features/match/MatchTable.tsx` (D-11 nav-call change)

**Analog:** itself — two existing call sites, same file.

**Desktop row click (current, ~line 174)**:
```tsx
onRowClick={disableNavigation ? undefined : (row) => navigate(`/matches/${row.original.id}`, { state: { from: location.pathname } })}
```
**Change to** (D-11 — append `location.search`):
```tsx
onRowClick={disableNavigation ? undefined : (row) => navigate(`/matches/${row.original.id}`, { state: { from: location.pathname + location.search } })}
```

**Mobile card click (current, ~line 198)**:
```tsx
: { onClick: () => navigate(`/matches/${match.id}`, { state: { from: location.pathname } }) })}
```
**Change identically**:
```tsx
: { onClick: () => navigate(`/matches/${match.id}`, { state: { from: location.pathname + location.search } }) })}
```
`location` already comes from `useLocation()` at the top of the file (line 9 import) — no new
import needed.

---

### `frontend/src/features/match/MatchDetailPage.tsx` (`resolveBackTarget`, D-12)

**Analog:** itself, current implementation (~line 89 onward):
```tsx
export function resolveBackTarget(state: unknown): { to: string; label: string } {
  const from = /* ...extract string from state.from... */;
  const isInAppPath =
    from !== null &&
    from.length >= 1 &&
    from[0] === '/' &&
    from[1] !== '/' &&
    from[1] !== '\\';

  if (!isInAppPath) {
    return { to: '/matches', label: 'Matches' };
  }

  return { to: from, label: from === '/matches' ? 'Matches' : 'Back' };
}
```
**D-12 change:** compare only the pathname portion (split off `?...` before the `===` check),
leave the in-app-path validation (first-char `/`, second-char guard) untouched since it must run
against the full `from` string (a bare pathname is still valid input):
```tsx
const [fromPath] = from.split('?');
return { to: from, label: fromPath === '/matches' ? 'Matches' : 'Back' };
```

---

### `frontend/src/components/ui/multi-select-dropdown.tsx` (shared, one-class fix)

**Analog:** itself — trigger `<span>`, current (line ~59-64):
```tsx
<span
  className={cn(
    "flex-1 truncate text-left",
    isPlaceholder ? "text-muted-foreground" : "text-foreground"
  )}
>
```
**Fix (UI-SPEC "Two items the planner must not lose" #1) — add `min-w-0`:**
```tsx
<span
  className={cn(
    "flex-1 min-w-0 truncate text-left",
    isPlaceholder ? "text-muted-foreground" : "text-foreground"
  )}
>
```
This is the CLAUDE.md flex-item truncation trap (`display:flex`, not the `<button>`-tag route) —
`flex-1` alone leaves `min-width: auto`, which stops `truncate` from ever clipping. This is a
shared component, so the fix also reaches `StatsPage`'s two existing dropdowns — that is
intentional (same latent bug, not a new regression) per UI-SPEC note.

---

## Shared Patterns

### Filter-pair + client-side join/derive shape
**Source:** `frontend/src/features/stats/StatsPage.tsx` (whole file)
**Apply to:** `MatchesPage.tsx`
Two independent `useQuery` calls (primary data + a small lookup list), a `useRef`-guarded
one-time seeding `useEffect`, `[...list].sort((a,b) => b.localeCompare(a))` for newest-first,
and an early-exit block (`isEmptySelection`/`isFilteredEmpty`) that renders its own message
instead of the data table.

### MultiSelectDropdown usage
**Source:** `frontend/src/features/stats/StatsPage.tsx` lines 128-149
**Apply to:** `MatchesPage.tsx`'s Season and Tournament filters — pass `options`, `selected`,
`onChange`, `triggerClassName="w-full"`, `maxHeight={240}` (default), and per UI-SPEC override
`placeholder` to `"All seasons"` / `"All tournaments"`.

### Origin-aware back navigation
**Source:** `frontend/src/features/match/MatchTable.tsx` (`navigate(..., { state: { from } })`)
and `frontend/src/features/match/MatchDetailPage.tsx` (`resolveBackTarget`)
**Apply to:** Both files above — D-11/D-12 are a matched pair; the pathname-vs-full-path
distinction must be applied consistently (nav call sends `pathname+search`, `resolveBackTarget`
navigates to the full value but labels off the pathname-only slice).

### Query keys
**Source:** `frontend/src/lib/queryKeys.ts`
**Apply to:** `MatchesPage.tsx` already uses `queryKeys.matches.all`; the new tournaments join
query reuses the existing `queryKeys.tournaments.all` (no new key needed — same key `StatsPage`
and `TournamentPage` already use, so cache is shared, not duplicated).

## No Analog Found

| File/Concern | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `setSearchParams` write usage (D-10) | hook usage | request-response | No file in this codebase currently *writes* the URL search params via `useSearchParams()` — three call sites (`TournamentPage`, `TournamentDetailPage`, `PlayerDetailPage`) only *read* via `useSearchParams()[0]`. Use the plain react-router-dom API (`const [searchParams, setSearchParams] = useSearchParams()`); no in-repo pattern to copy for the write half, follow library docs / D-10/D-13's URL contract directly. |
| Season/tournament mutual-constraint pruning (E3 partial, UI-SPEC) | transform | transform | New logic — pruning an already-selected tournament ID when it falls outside the newly narrowed season-scoped option set has no existing analog; implement directly from D-16 + the UI-SPEC note ("prune, don't leave applied-but-invisible"), keeping the URL param in sync per the same note. |
| Degraded-tournament-query-failure branch (UI-SPEC §4) | error handling | request-response | New: distinguishes a failed `matches` query (full-page error, existing) from a failed `tournaments` query (hide filter row, render unscoped list) — no prior page in this codebase has two independent queries with asymmetric failure handling like this. |

## Metadata

**Analog search scope:** `frontend/src/features/match/`, `frontend/src/features/stats/`,
`frontend/src/features/tournament/`, `frontend/src/components/ui/`, `frontend/src/lib/queryKeys.ts`
**Files scanned:** `MatchesPage.tsx`, `MatchTable.tsx`, `MatchTable.test.tsx`, `MatchDetailPage.tsx`,
`StatsPage.tsx`, `multi-select-dropdown.tsx`, `TournamentPage.tsx`, `TournamentDetailPage.tsx`,
`PlayerDetailPage.tsx`, `queryKeys.ts`, `types/tournament.ts`
**Pattern extraction date:** 2026-09-12
