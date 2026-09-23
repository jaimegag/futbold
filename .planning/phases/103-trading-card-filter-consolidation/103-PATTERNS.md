# Phase 103: Trading Card Filter Consolidation - Pattern Map

**Mapped:** 2026-09-22
**Files analyzed:** 8 (3 modified consumers, 1 new hook, 1 new lib module, 1 modified test file,
1 modified test-only import, 1 read-only integration point)
**Analogs found:** 8 / 8 — this phase's own three duplicated copies ARE each other's analogs; no
file needs a pattern imported from an unrelated feature.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|-----------------|---------------|
| `frontend/src/lib/useStatsFilterDefaults.ts` (new) | hook | request-response (seeds state from 2 queries) | `frontend/src/features/cards/CardsPage.tsx` (seeding block, lines 44–81) + `frontend/src/features/player-detail/PlayerTradingCard.tsx` (seeding block, lines 165–220) | exact (this phase's own duplicated logic, extracted) |
| `frontend/src/lib/statsFilterOptions.ts` (modified — gains `defaultTournamentSelection`) | utility | transform | `frontend/src/features/stats/StatsPage.tsx:16-28` (current home of the function) | exact |
| `frontend/src/features/cards/CardsPage.tsx` (modified — deletes seeding, calls hook) | component (page) | request-response | itself, pre-refactor (own seeding block, lines 44–81) | exact |
| `frontend/src/features/stats/StatsPage.tsx` (modified — deletes seeding + inline tabs, calls hook, renders `STATS_FILTER_OPTIONS`) | component (page) | request-response | `frontend/src/features/cards/CardsPage.tsx:113-130` (tab bar already driven by `STATS_FILTER_OPTIONS`) | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modified — deletes seeding + reset effect, calls hook with `enabled: !isControlled`, `resetKey`) | component | request-response | itself, pre-refactor (seed effects 169-210, reset effect 216-220) | exact |
| `frontend/src/features/stats/StatsPage.test.tsx` (modified — `defaultTournamentSelection` tests move or the import is repointed) | test | transform | itself (pure-function unit tests, no rendering) | exact |
| `frontend/src/lib/useStatsFilterDefaults.test.ts` (new) | test | request-response | `frontend/src/features/match/useMatchMutations.test.ts` (renderHook + QueryClientProvider wrapper pattern) | role-match (closest existing `renderHook` usage in the repo; that hook is a mutation, this one is seeded state, but the harness shape — wrapper, fresh `QueryClient`, `waitFor` — transfers directly) |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (modified — add WR-02 cached-switch test, possibly repoint pre-seed keys) | test | request-response | itself (`renderCard` helper, lines 86-107; CR-01 deferred-tournaments harness, lines 716-743) | exact |

## Pattern Assignments

### `frontend/src/lib/useStatsFilterDefaults.ts` (new hook)

**Analog:** the three existing copies of the seeding logic — `CardsPage.tsx` (uncontrolled-only
consumer, simplest shape) and `PlayerTradingCard.tsx` (the one with `isControlled` gating and the
reset effect this hook replaces). Read both before writing; `StatsPage.tsx`'s copy is
byte-identical to `CardsPage.tsx`'s and adds nothing new.

**Imports pattern** — from `CardsPage.tsx` lines 1-11 (trim to what the hook itself needs — it does
NOT import `useQuery`/API modules; queries stay in the calling components per D-01's input shape
`{ tournaments, seasons, tournamentsSuccess, enabled?, resetKey? }`):
```typescript
import { useEffect, useRef, useState } from 'react';
import { defaultTournamentSelection } from './statsFilterOptions'; // after D-02 moves it here
import type { Tournament } from '@/types/tournament';
```

**Core seeding pattern** — `CardsPage.tsx` lines 44-81 (tournament seed, season seed, empty-tournament
fallback — this is the fullest of the three copies to model the hook's return shape against):
```typescript
const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));

// Seed the default selection exactly once when options first load.
// After that, raw selection state is the source of truth — "Clear" empties it.
const seededTournaments = useRef(false);
useEffect(() => {
  if (!seededTournaments.current && tournaments.length > 0) {
    setSelectedTournamentIds(defaultTournamentSelection(tournaments));
    seededTournaments.current = true;
  }
}, [tournaments]);

const seededSeasons = useRef(false);
useEffect(() => {
  if (!seededSeasons.current && sortedSeasons.length > 0) {
    setSelectedSeasons([sortedSeasons[0]]);
    seededSeasons.current = true;
  }
}, [sortedSeasons]);

// D-100-05: when the tournament list resolves successfully to empty (no tournaments
// at all), fall back to the All Time tab rather than sitting inert on an unselectable
// By Tournament with no options. Gated on isSuccess (not a loading flag or bare length
// check) so this never fires against a still-empty pre-fetch array and never masks the
// tournamentsError branch above. One-shot, like the seed effects above.
const seededEmptyTournamentFallback = useRef(false);
useEffect(() => {
  if (!seededEmptyTournamentFallback.current && tournamentsSuccess && tournaments.length === 0) {
    // WR-01: only override the tab the empty list made unusable, never an explicit
    // user choice.
    if (tab === 'by-tournament') {
      setTab('all-time');
    }
    seededEmptyTournamentFallback.current = true;
  }
}, [tournamentsSuccess, tournaments, tab]);
```
D-03 requires these three comment blocks (Seed.../D-100-05/WR-01 reasoning) carried over
**verbatim**, not reworded — copy the text above exactly, adjusting only variable names if the hook
renames them.

**Controlled/enabled gating pattern** — `PlayerTradingCard.tsx` lines 146-147, 154, 162, 171, 179,
194: every seeding effect and every query is additionally gated on `!isControlled`
(`enabled` in the hook's terms). This is the shape `enabled` (default `true`) must reproduce —
CardsPage/StatsPage always pass `enabled: true` (or omit it), the card passes `!isControlled`:
```typescript
enabled: !isControlled,
```
and inside each effect:
```typescript
if (!isControlled && !seededTournaments.current && tournaments.length > 0) { ... }
```

**WR-02 fix mechanism (D-05)** — replaces `PlayerTradingCard.tsx`'s reset effect (lines 212-220)
entirely. Do NOT port the reset effect; port only the *problem it solved* into a different
mechanism:
```typescript
// PRE-PHASE (being replaced, do not carry forward as-is):
// useEffect(() => {
//   seededTournaments.current = false;
//   seededSeasons.current = false;
//   seededEmptyTournamentFallback.current = false;
// }, [token, playerId]);
```
D-05's replacement shape (no prior code to copy — this is new, per Claude's Discretion on exact
form): a single ref storing the `resetKey` the seeding ran for, compared on every seed check instead
of a boolean:
```typescript
const seededFor = useRef<string | undefined>(undefined);
// seed when: enabled && seededFor.current !== resetKey && <source data ready>
```
D-07: a `resetKey` change must reset `tab` back to `'by-tournament'` too (not just the two
selection arrays) before the empty-tournament fallback re-evaluates — this is new behavior beyond
what any of the three current copies do; there is no existing analog for it because the current
reset effect (lines 216-220) never touches `tab`.

**Error handling:** none of the three source copies have try/catch — seeding is derived from
query data, not API calls the hook itself makes. No error-handling pattern to carry over.

---

### `frontend/src/lib/statsFilterOptions.ts` (add `defaultTournamentSelection`, D-02)

**Analog:** `frontend/src/features/stats/StatsPage.tsx` lines 16-28 (current definition).

**Exact code to move** (drop the `eslint-disable react-refresh/only-export-components` — D-02 says
this file is lib-only, not a component module, so the disable comment is no longer needed):
```typescript
// Seeds the "By Tournament" selection (D-06): the manager-flagged active tournament if one
// exists, else the first tournament in the list (today's pre-phase fallback), else empty.
// Pure — no hooks, no side effects — so the seeding rule is unit-testable directly.
export function defaultTournamentSelection(tournaments: Tournament[]): string[] {
  if (tournaments.length === 0) return [];
  const active = tournaments.find(t => t.isActive);
  const chosen = active ?? tournaments[0];
  return [String(chosen.id)];
}
```
Needs `import type { Tournament } from '@/types/tournament';` added to
`statsFilterOptions.ts` (not currently imported there).

---

### `frontend/src/features/cards/CardsPage.tsx` (modified)

**Analog:** itself pre-refactor. Delete lines 48-81 (both seed effects + fallback effect + their
`useRef` declarations) and the `defaultTournamentSelection` import at line 11 (now sourced
transitively through the hook, not imported directly — confirm at implementation time whether
`CardsPage` still needs a direct import; per D-01 it should not, since the hook owns seeding).
Replace `useState` calls at lines 16-18 with a call to `useStatsFilterDefaults({ tournaments,
seasons, tournamentsSuccess, enabled: true })` (or omit `enabled`, defaults true — D-01). The
`tournamentsSuccess` field already exists at line 34, ready to pass through unchanged. `sortedSeasons`
(line 44) also moves inside the hook — stop computing it locally.

**Untouched:** `enabled: !isControlled` does not apply here (CardsPage has no controlled mode of
its own — it IS the controller for the card). `isEmptySelection` (lines 83-85), the tab bar (lines
113-130, already `STATS_FILTER_OPTIONS`-driven — no analog needed elsewhere, this file is already
the reference other files converge toward per D-04), and the `<PlayerTradingCard controlledTab=...>`
usage (lines 187-193) are unaffected.

---

### `frontend/src/features/stats/StatsPage.tsx` (modified, D-04)

**Analog for the hook call:** `CardsPage.tsx`'s post-refactor shape (see above) — StatsPage's
current seeding block (lines 50-66) is byte-identical to CardsPage's pre-refactor block, so the
replacement is the same hook call with the same `{ tournaments, seasons, tournamentsSuccess: ... }`
shape. Note: StatsPage's current `useQuery` for tournaments (lines 43-46) does NOT currently
destructure `isSuccess` — that field must be added to the destructure before it can be passed to the
hook (`CardsPage.tsx` lines 30-38 already does this: `isSuccess: tournamentsSuccess`).

**Analog for the tab bar (D-04):** `CardsPage.tsx` lines 113-130 — replace the inline `tabs` array
(current `StatsPage.tsx` lines 104-108) and its rendering (lines 113-128) with the
`STATS_FILTER_OPTIONS`-driven version:
```typescript
{STATS_FILTER_OPTIONS.map(t => (
  <button
    key={t.id}
    type="button"
    aria-pressed={tab === t.id}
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
Note StatsPage's current button className (line 121: `border-b-2 border-foreground **font-medium**
text-sm`) differs slightly from CardsPage's (no `font-medium`, has `aria-pressed`). D-04 says
"Nothing users see changes apart from the zero-tournament case" — preserve StatsPage's existing
visual className exactly (do not silently adopt CardsPage's styling or `aria-pressed` addition;
that would be an unrequested visual change outside phase scope), only replace the *data source*
(`tabs` → `STATS_FILTER_OPTIONS`) and the loop mechanics.

**Import to add:** `import { defaultTournamentSelection } from '@/lib/statsFilterOptions';` is no
longer needed directly in `StatsPage.tsx` once seeding moves into the hook — but the file must keep
exporting or re-exporting nothing, since D-02 says the function moves OUT and existing importers
(`StatsPage.test.tsx`, `CardsPage.tsx`, `PlayerTradingCard.tsx`) get repointed to `@/lib/...`.

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modified)

**Analog:** itself pre-refactor, lines 146-230 — this is the fullest existing instance (controlled
gating + reset effect) and shows the shape to preserve:
```typescript
const isControlled = controlledTab !== undefined;
const activeTab = isControlled ? controlledTab : tab;
```
This distinction stays untouched — D-01 says the hook is off (`enabled: false`) when controlled,
but `isControlled`/`activeTab`/`effectiveTournamentIds`/`effectiveSeasons` (lines 146-147, 222-229)
remain local to the component, since they also gate the query `enabled` flags at lines 154, 162
(unrelated to the seeding hook) and the display logic below.

**resetKey construction (Claude's Discretion, D-01):** no existing precedent in the codebase for a
derived cache-buster key of this shape. Nearest analog is the WR-01 reset effect being replaced
(lines 216-220), whose dependency array `[token, playerId]` is exactly the two values D-01 says to
derive `resetKey` from. A minimal-risk choice consistent with the codebase's key-building
convention (`queryKeys.ts` uses array/tuple keys, not template strings — see
`viewTournamentsManager: (playerId) => ['player-view', 'tournaments-manager', playerId]`) is:
```typescript
const resetKey = `${token ?? ''}:${playerId}`;
```
or pass `token`/`playerId` as two separate hook inputs and let the hook join them — either is within
discretion; whichever is chosen, the hook call becomes:
```typescript
const filterDefaults = useStatsFilterDefaults({
  tournaments,
  seasons,
  tournamentsSuccess,
  enabled: !isControlled,
  resetKey,
});
```

**Delete:** the seed effects (lines 169-183), the empty-tournament fallback effect (lines 191-210),
and the WR-01 reset effect (lines 212-220) — all replaced by the hook call. Keep the
`defaultTournamentSelection` import only if the component still calls it directly elsewhere (it
should not after this refactor — verify no other call site remains before deleting the import at
line 12).

---

### `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (modified — WR-02 test)

**Analog:** the CR-01 harness already in this file, lines 695-743 (`renderWithDeferredTournaments`,
`resolveEmpty`, the `act(async () => await new Promise(resolve => setTimeout(resolve, 0)))` flush
pattern) — reuse the flush idiom for any assertion that depends on an effect settling after a
`rerender`. Also reuse `renderCard` (lines 86-107) as the base harness, but the WR-02 test needs
`rerender`, which `renderCard`'s current signature (calling `render(...)` and returning its result)
already exposes via RTL's return value — no change needed to `renderCard` itself, just destructure
`rerender` from its return.

**Cache pre-seeding shapes** — `renderCard`, lines 94-97, shows the literal (not `queryKeys.*`
builder) query keys used for pre-seed today:
```typescript
client.setQueryData(['stats-seasons'], []);
client.setQueryData(['tournaments'], []);
```
These are the MANAGER-mode filter-option keys (`queryKeys.stats.seasons()` → `['stats-seasons']`
per `frontend/src/lib/queryKeys.ts:91`, and `queryKeys.tournaments.all` → `['tournaments']` per
`queryKeys.ts:66` — used when no `token` prop is passed, i.e. `!isControlled` manager mode, matching
`PlayerDetailPage.tsx:211-215`'s usage). For the WR-02 test (per the folded todo's recipe: render
`playerId={1}`, pre-seed player 2's queries, `rerender` with `playerId={2}`), the per-PLAYER cache
key that must be pre-seeded is `queryKeys.players.viewTournamentsManager(playerId)` →
`['player-view', 'tournaments-manager', playerId]` (`queryKeys.ts:33`) — NOT the two keys above,
which are player-agnostic. Example shape for pre-seeding player 2's tournaments before the
`rerender`:
```typescript
client.setQueryData(queryKeys.players.viewTournamentsManager(2), [
  { id: 9, name: 'Player 2 Cup', format: 'LEAGUE', season: '2025', startDate: null, endDate: null,
    gameDuration: 90, squadSize: null, isActive: true },
]);
```
(`queryKeys` must be imported into the test file — it currently is not; add
`import { queryKeys } from '@/lib/queryKeys';`.)

**Red-check requirement (D-06):** per CLAUDE.md's "red-check every regression test" rule and the
folded WR-02 todo, this new test MUST be run once against the pre-D-05 (`seeded*` boolean flags +
separate reset effect) code with the reset effect's dependency array deliberately reverted, confirm
it fails with the expected assertion, before trusting the green run against the D-05 fix.

---

### `frontend/src/lib/useStatsFilterDefaults.test.ts` (new)

**Analog:** `frontend/src/features/match/useMatchMutations.test.ts` (whole file, 95 lines) — the
only existing `renderHook` usage in this codebase. Copy its harness shape (import list lines 1-5,
wrapper function lines 21-23, `QueryClient` construction lines 16-18), even though the underlying
hook under test is a mutation, not seeded state — the wrapper/harness code is identical either way:
```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactNode } from 'react';
import { useStatsFilterDefaults } from './useStatsFilterDefaults';

describe('useStatsFilterDefaults', () => {
  it('...', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    function wrapper({ children }: { children: ReactNode }) {
      return createElement(QueryClientProvider, { client: queryClient }, children);
    }

    const { result, rerender } = renderHook(
      (props) => useStatsFilterDefaults(props),
      { wrapper, initialProps: { tournaments: [], seasons: [], tournamentsSuccess: false } },
    );
    // ...
  });
});
```
Note `useStatsFilterDefaults` per D-01 does not itself call `useQuery` (tournaments/seasons/
tournamentsSuccess are passed in as props, not fetched inside the hook), so the `QueryClientProvider`
wrapper may be unnecessary for this hook's own unit tests — include it only if the hook's
implementation ends up touching `queryClient` directly (e.g. for cache reads); otherwise a bare
`renderHook(() => useStatsFilterDefaults(props))` with no wrapper is simpler and still valid RTL
usage. Decide once the hook's final signature is implemented.

---

## Shared Patterns

### One-time seed via boolean ref, replaced by keyed ref (D-05)
**Source:** `CardsPage.tsx` lines 46-62, `StatsPage.tsx` lines 50-66, `PlayerTradingCard.tsx`
lines 167-183 (three near-identical copies being consolidated)
**Apply to:** the new `useStatsFilterDefaults` hook only — this pattern's replacement (`seededFor`
ref keyed on `resetKey`, D-05) is the entire point of the phase; it must not be re-copied into any
of the three calling components.

### D-100-05 empty-tournament → All Time fallback
**Source:** `CardsPage.tsx` lines 69-81, `PlayerTradingCard.tsx` lines 191-210 (StatsPage.tsx has no
copy today — D-04 adds it there for the first time via the shared hook)
**Apply to:** `useStatsFilterDefaults` hook (owns the fallback per D-01/D-03); consumed by all three
pages once StatsPage adopts the hook.
**Comment text to preserve verbatim (D-03):**
```
// D-100-05: when the tournament list resolves successfully to empty (no tournaments
// at all), fall back to the All Time tab rather than sitting inert on an unselectable
// By Tournament with no options. Gated on isSuccess (not a loading flag or bare length
// check) so this never fires against a still-empty pre-fetch array and never masks the
// tournamentsError branch above. One-shot, like the seed effects above.
```
plus the WR-01/CR-01 "only override the tab the empty list made unusable" comment from
`PlayerTradingCard.tsx` lines 199-204.

### `STATS_FILTER_OPTIONS`-driven tab bar
**Source:** `CardsPage.tsx` lines 113-130 (already the reference implementation — D-04 makes
`StatsPage.tsx` match it)
**Apply to:** `StatsPage.tsx`'s tab bar only; `PlayerTradingCard.tsx`'s uncontrolled `Select` already
consumes `STATS_FILTER_OPTIONS` too (lines 297-303), unaffected by this phase.

### Controlled/uncontrolled dual-mode gating
**Source:** `PlayerTradingCard.tsx` lines 146-147 (`isControlled`), 154/162 (`enabled: !isControlled`
on the filter-option queries)
**Apply to:** the new hook's `enabled` input (D-01) — `CardsPage`/`StatsPage` always pass `true`
(or omit it), `PlayerTradingCard` passes `!isControlled`.

## No Analog Found

None — every file in scope is either one of the three existing duplicated copies (which serve as
each other's analog) or a test file with a directly comparable existing test file in the same
directory.

## Metadata

**Analog search scope:** `frontend/src/features/cards/`, `frontend/src/features/stats/`,
`frontend/src/features/player-detail/`, `frontend/src/lib/`, `frontend/src/hooks/`,
`frontend/src/features/*/use*.ts(x)` (all existing custom hooks), `frontend/src/features/match/`
(for the one existing `renderHook` test in the repo)
**Files scanned:** `CardsPage.tsx`, `StatsPage.tsx`, `StatsPage.test.tsx`, `PlayerTradingCard.tsx`,
`PlayerTradingCard.test.tsx`, `PlayerDetailPage.tsx`, `statsFilterOptions.ts`, `queryKeys.ts`,
`useCanWrite.ts`, `usePlayerView.ts`, `useMatchMutations.ts`, `useMatchMutations.test.ts`
**Pattern extraction date:** 2026-09-22
**Tracked-source gate:** all 12 files scanned confirmed via `git ls-files` — no gitignored mirrors
involved (this repo has no `.gsd/capabilities/` mirror structure; plain feature-directory source).
