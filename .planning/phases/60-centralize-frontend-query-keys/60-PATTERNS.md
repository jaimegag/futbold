# Phase 60: Centralize Frontend Query Keys - Pattern Map

**Mapped:** 2026-07-02
**Files analyzed:** 27 (1 new factory module + 1 new/optional test + 1 config + 24 call-site files)
**Analogs found:** 27 / 27 (in-repo self-analogs for call sites; queryClient.ts for factory shape; no in-repo analog for the ESLint rule itself — noted below)

This is a mechanical centralization refactor (D-02: exact 1:1 key parity), so the dominant "analog" relationship is **existing call sites → same call sites rewritten to use the factory**, plus the five existing partial key constants as the shape-analog for the new factory. There is no pre-existing hierarchical key factory anywhere in the repo — `frontend/src/lib/queryKeys.ts` is a wholly new module, modeled on `frontend/src/lib/queryClient.ts` for file placement/export style and on the five existing constants for key-string fidelity.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/lib/queryKeys.ts` (new) | utility (factory/config) | transform | `frontend/src/lib/queryClient.ts` (module style) + 5 existing key constants (content) | role-match (no factory precedent exists) |
| `frontend/src/lib/queryKeys.test.ts` (new, optional) | test | transform | `frontend/src/lib/queryClient.test.ts` | exact (unit-test-a-lib-module pattern) |
| `frontend/eslint.config.js` (modified) | config | n/a | itself (only ESLint config in repo) | role-match (rule body has no in-repo precedent) |
| `frontend/src/features/roster/usePlayerMutations.ts` | hook (mutations) | CRUD | self (canonical form for this pattern) | exact |
| `frontend/src/features/match/useMatchMutations.ts` | hook (mutations) | CRUD | self; also analog for multi-key invalidation | exact |
| `frontend/src/features/match/useStatsMutations.ts` | hook (mutations) | CRUD | self; analog for parameterized key function | exact |
| `frontend/src/features/tournament/useTournamentMutations.ts` | hook (mutations) | CRUD | self (same shape as usePlayerMutations) | exact |
| `frontend/src/features/import/useImportMutations.ts` | hook (mutations) | CRUD + desync fix (D-04) | self; cross-feature invalidation analog | exact |
| `frontend/src/features/player-view/usePlayerView.ts` | hook (query+mutation) | request-response | self; dual manager/token analog | exact |
| `frontend/src/features/auth/useAuthMutations.ts` | hook (mutations) | request-response | n/a — no queryKey usage, **no migration needed** | n/a |
| `frontend/src/features/tournament/LeagueStandingsTable.tsx` | component | CRUD | self; analog for a **local (in-component) key promoted to factory** | exact |
| `frontend/src/features/roster/RosterPage.tsx` | component (page) | request-response | self / `MatchesPage.tsx` | exact |
| `frontend/src/features/match/MatchesPage.tsx` | component (page) | request-response | self (already uses `MATCHES_KEY` import) | exact |
| `frontend/src/features/match/MatchDetailPage.tsx` | component (page) | request-response | self; analog for a page with 3 queries + 2 invalidation sites | exact |
| `frontend/src/features/match/MatchForm.tsx` | component | request-response | self (`TOURNAMENTS_KEY` + raw `['bracket', id]`) | exact |
| `frontend/src/features/match/MatchEventTable.tsx` | component | request-response | self | exact |
| `frontend/src/features/match/PlayerStatsTable.tsx` | component | request-response | self (already uses `MATCH_STATS_KEY(matchId)`) | exact |
| `frontend/src/features/match/SquadPicker.tsx` | component | request-response | self | exact |
| `frontend/src/features/tournament/TournamentPage.tsx` | component (page) | request-response | self | exact |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | component (page) | request-response | self | exact |
| `frontend/src/features/tournament/CupBracketSection.tsx` | component | CRUD | self; analog for 5x repeated `['bracket', tournamentId]` in one file | exact |
| `frontend/src/features/import/ImportDialog.tsx` | component | request-response | self | exact |
| `frontend/src/features/import/ImportPage.tsx` | component (page) | request-response | self | exact |
| `frontend/src/features/cards/CardsPage.tsx` | component (page) | request-response | self | exact |
| `frontend/src/features/roster/GetLinkDialog.tsx` | component | request-response | self; `['player-token', id]` query+invalidate pair | exact |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | component (page) | request-response | self; **dual manager/token key** analog | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | self; **compound filtered key** + dual manager/token analog | exact |
| `frontend/src/features/stats/StatsPage.tsx` | component (page) | request-response | self; **compound filtered key** analog (2 instances) | exact |
| `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` | component | request-response | self; **compound filtered key** analog | exact |

Excluded: `frontend/src/components/layout/AppNav.test.tsx` matched the initial `grep` for `useQuery`/`useMutation` but on inspection contains no `queryKey`/`invalidateQueries` call — it only wraps components in a `QueryClientProvider` for testing. No migration needed.

## Pattern Assignments

### `frontend/src/lib/queryKeys.ts` (new factory module)

**Shape analog:** the 5 existing partial constants (below), consolidated into one hierarchical `as const` object per D-01. **File-placement/style analog:** `frontend/src/lib/queryClient.ts`.

**Existing constants to consolidate** (`frontend/src/lib/queryClient.ts` sibling files):
```typescript
// frontend/src/features/roster/usePlayerMutations.ts:5 (module-private)
const PLAYERS_KEY = ['players'] as const;

// frontend/src/features/match/useMatchMutations.ts:11 (exported)
export const MATCHES_KEY = ['matches'] as const;

// frontend/src/features/match/useStatsMutations.ts:5 (exported, parameterized)
export const MATCH_STATS_KEY = (matchId: number) => ['match-stats', matchId] as const;

// frontend/src/features/tournament/useTournamentMutations.ts:5 (exported)
export const TOURNAMENTS_KEY = ['tournaments'] as const;

// frontend/src/features/tournament/LeagueStandingsTable.tsx:28 (local, in-component)
const STANDINGS_KEY = ['standings', tournamentId];
```

**Module-header style analog** (`frontend/src/lib/queryClient.ts:1-2`):
```typescript
import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { ApiError } from '@/api/client';
```
`queryKeys.ts` needs no imports (pure data — array literals only), but should match the file's doc-comment convention: `queryClient.ts` uses block comments above exported functions explaining *why* (see lines 4-16, referencing D-04/D-11/D-13/D-14 decision IDs). Do the same for any non-obvious key (e.g. reference D-04 above the `MATCH_STATS_KEY`/dead-`stats`-key fix, and note in a comment above `players.cardStats` that the test `PlayerTradingCard.test.tsx` pins its exact shape).

**`Tab` union (cardStats activeTab param):** the real type in `frontend/src/features/player-detail/PlayerTradingCard.tsx` is `'all-time' | 'by-season' | 'by-tournament'` — there is NO 'overall' value. Type `cardStats`'s activeTab param to this union so test literals compile.

**Full target key inventory** (22 distinct key shapes found — supersedes CONTEXT.md's ~15-item summary, which collapsed some compound/dual-mode keys):

| Current raw key | Call sites | Proposed factory access |
|---|---|---|
| `['players']` | `usePlayerMutations.ts:5,11,19,27,35,43,51`; `CardsPage.tsx:23`; `MatchDetailPage.tsx:109`; `SquadPicker.tsx:30`; `RosterPage.tsx:19` | `queryKeys.players.all` |
| `['player', id]` | `PlayerDetailPage.tsx:67` | `queryKeys.players.detail(id)` |
| `['player-detail', 'stats', playerId]` | `PlayerDetailPage.tsx:46` | `queryKeys.players.detailStats(playerId)` |
| `['player-detail', 'matches', playerId]` | `PlayerDetailPage.tsx:56` | `queryKeys.players.detailMatches(playerId)` |
| `['player-view', 'stats', token]` | `PlayerDetailPage.tsx:46`; `usePlayerView.ts:6` | `queryKeys.players.viewStats(token)` |
| `['player-view', 'matches', token]` | `PlayerDetailPage.tsx:56`; `usePlayerView.ts:14` | `queryKeys.players.viewMatches(token)` |
| `['player-view', 'seasons', token]` | `PlayerTradingCard.tsx:58` | `queryKeys.players.viewSeasons(token)` |
| `['player-view', 'tournaments', token]` | `PlayerTradingCard.tsx:64` | `queryKeys.players.viewTournaments(token)` |
| `['player-token', id]` | `GetLinkDialog.tsx:27,51`; `usePlayerView.ts:25` | `queryKeys.players.token(id)` |
| `['matches']` | `MATCHES_KEY` — `useMatchMutations.ts:11`; `MatchesPage.tsx:16`; `TournamentDetailPage.tsx:43`; `ImportDialog.tsx:47`; `MatchDetailPage.tsx:166,178`; `useImportMutations.ts:4,26` | `queryKeys.matches.all` |
| `['match', id]` | `MatchDetailPage.tsx:97,165,177`; `useMatchMutations.ts:34,49,64`; `useImportMutations.ts:27` | `queryKeys.matches.detail(id)` |
| `['squad', matchId]` | `MatchDetailPage.tsx:103`; `SquadPicker.tsx:25`; `useMatchMutations.ts:90`; `useImportMutations.ts:30` | `queryKeys.matches.squad(matchId)` |
| `['events', matchId]` | `MatchEventTable.tsx:136`; `useMatchMutations.ts:106`; `useImportMutations.ts:29` | `queryKeys.matches.events(matchId)` |
| `['bracket', tournamentId]` | `MatchForm.tsx:67`; `CupBracketSection.tsx:42,161,210,216,229`; `useMatchMutations.ts:21,36,51` | `queryKeys.tournaments.bracket(tournamentId)` |
| `['tournaments']` | `TOURNAMENTS_KEY` — `useTournamentMutations.ts:5`; `TournamentPage.tsx:17`; `MatchForm.tsx:46`; `ImportDialog.tsx:41`; `CardsPage.tsx:33`; `StatsPage.tsx:27`; `PlayerTradingCard.tsx:64` (token-less branch) | `queryKeys.tournaments.all` |
| `['tournament', id]` | `TournamentDetailPage.tsx:37` | `queryKeys.tournaments.detail(id)` |
| `['standings', tournamentId]` | local `STANDINGS_KEY` — `LeagueStandingsTable.tsx:28,31,42,47,52` | `queryKeys.tournaments.standings(tournamentId)` |
| `['match-stats', matchId]` | `MATCH_STATS_KEY` — `useStatsMutations.ts:5,12,22`; `PlayerStatsTable.tsx:36` | `queryKeys.stats.match(matchId)` |
| `['stats-seasons']` | `CardsPage.tsx:28`; `StatsPage.tsx:22`; `PlayerTradingCard.tsx:58` (token-less branch) | `queryKeys.stats.seasons()` |
| `['import-log']` | `ImportPage.tsx:11`; `useImportMutations.ts:31` | `queryKeys.imports.log()` |
| **DEAD** `['stats', matchId]` (D-04 fix) | `useImportMutations.ts:28` | **Delete this invalidation; replace with `queryKeys.stats.match(data.matchId)`** so it actually matches `PlayerStatsTable.tsx`'s query key |
| `['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, ...sortedTournamentIds, ...sortedSeasons]` | `PlayerTradingCard.tsx:122-126` — **pinned by `PlayerTradingCard.test.tsx:268,293`** | `queryKeys.players.cardStats(playerId, token, activeTab, tournamentIds, seasons)` — function must reproduce identical array contents/order, see below |
| `['aggregate-stats', tab, ...sortedTournamentIds, ...sortedSeasons]` | `StatsPage.tsx:56-61` | `queryKeys.stats.aggregate(tab, tournamentIds, seasons)` |
| `['position-breakdown', tab, ...sortedTournamentIds, ...sortedSeasons]` | `StatsPage.tsx:77-82` | `queryKeys.stats.positionBreakdown(tab, tournamentIds, seasons)` |
| `['player-stats', playerId, ...sortedTournamentIds, ...sortedSeasons]` | `PlayerMatchBreakdownDialog.tsx:34-39` | `queryKeys.stats.playerBreakdown(playerId, tournamentIds, seasons)` |

---

### Mutation hooks (role: hook, CRUD) — `usePlayerMutations.ts` is the canonical shape

**Analog file:** `frontend/src/features/roster/usePlayerMutations.ts` (full file, 53 lines)

**Imports pattern** (lines 1-3):
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import type { CreatePlayerDto, UpdatePlayerDto } from '@/types/player';
```
Add `import { queryKeys } from '@/lib/queryKeys';` and drop the local `const PLAYERS_KEY = ['players'] as const;` (line 5).

**Core mutation + invalidation pattern** (lines 7-13):
```typescript
export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlayerDto) => playersApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PLAYERS_KEY }),
  });
}
```
becomes `queryClient.invalidateQueries({ queryKey: queryKeys.players.all })`. Same substitution repeats 6x in this file (lines 11,19,27,35,43,51) — mechanical find/replace of `PLAYERS_KEY` → `queryKeys.players.all`.

**Multi-key invalidation analog:** `frontend/src/features/match/useMatchMutations.ts:18-23` (conditional second invalidation):
```typescript
onSuccess: (_, { tournamentId }) => {
  queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
  if (tournamentId) {
    queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] });
  }
},
```
becomes `queryKeys.matches.all` and `queryKeys.tournaments.bracket(tournamentId)` respectively. Same file has 3 near-identical blocks (lines 18-23, 32-38, 47-53) plus 2 single-key ones (`['match', id]` at 34,49,64; `['squad', matchId]` at 90; `['events', matchId]` at 106) — every one is a straight literal-to-factory-call swap, no logic change.

**Parameterized key function analog:** `frontend/src/features/match/useStatsMutations.ts:5,12,22`:
```typescript
export const MATCH_STATS_KEY = (matchId: number) => ['match-stats', matchId] as const;
...
queryClient.invalidateQueries({ queryKey: MATCH_STATS_KEY(matchId) });
```
This is the direct precedent for `queryKeys.stats.match(matchId)` — both current call sites (this file) and `PlayerStatsTable.tsx:36` already call it as a function, so this migration is `import { queryKeys } from '@/lib/queryKeys'` + rename only, once `MATCH_STATS_KEY` is either re-pointed at `queryKeys.stats.match` or removed in favor of the factory (CONTEXT.md D-04 discretion: either is fine).

**Cross-feature invalidation + D-04 desync fix:** `frontend/src/features/import/useImportMutations.ts:1-33` (full file):
```typescript
import { MATCHES_KEY } from '@/features/match/useMatchMutations';
...
onSuccess: (data) => {
  queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
  queryClient.invalidateQueries({ queryKey: ['match', data.matchId] });
  queryClient.invalidateQueries({ queryKey: ['stats', data.matchId] });   // DEAD — see D-04
  queryClient.invalidateQueries({ queryKey: ['events', data.matchId] });
  queryClient.invalidateQueries({ queryKey: ['squad', data.matchId] });
  queryClient.invalidateQueries({ queryKey: ['import-log'] });
},
```
Import of `MATCHES_KEY` from a sibling feature's mutation hook is exactly the cross-feature coupling this phase eliminates — replace with `import { queryKeys } from '@/lib/queryKeys'` (no more reaching into `@/features/match/useMatchMutations`). The `['stats', data.matchId]` line is the confirmed dead invalidation (D-04): change to `queryKeys.stats.match(data.matchId)` so it actually matches `PlayerStatsTable.tsx:36`'s `MATCH_STATS_KEY(matchId)` query.

---

### Page/component `useQuery` call sites (role: component, request-response)

**Analog:** `frontend/src/features/roster/RosterPage.tsx:18-19` (simplest case) and `frontend/src/features/match/MatchDetailPage.tsx:96-111` (multi-query page):
```typescript
const { data: match, isLoading, error } = useQuery({
  queryKey: ['match', matchId],
  queryFn: () => matchesApi.getById(matchId),
  enabled: !isNaN(matchId),
});

const { data: squad = [] } = useQuery({
  queryKey: ['squad', matchId],
  queryFn: () => matchesApi.getSquad(matchId),
  enabled: !isNaN(matchId),
});

const { data: allPlayers = [] } = useQuery({
  queryKey: ['players'],
  queryFn: playersApi.getAll,
});
```
becomes `queryKey: queryKeys.matches.detail(matchId)`, `queryKeys.matches.squad(matchId)`, `queryKeys.players.all` — only the `queryKey:` line changes; `queryFn`/`enabled`/destructuring untouched. Same file's two `invalidateQueries` call sites (lines 165-166, 177-178) already import `MATCHES_KEY` from `./useMatchMutations` — switch that import to `queryKeys` from `@/lib/queryKeys`.

**Repeated-literal-in-one-file analog:** `frontend/src/features/tournament/CupBracketSection.tsx` uses the raw literal `['bracket', tournamentId]` 5 times (lines 42, 161, 210, 216, 229) across 2 mutations, 1 query, and 2 more mutations — the ESLint rule (D-03) is specifically aimed at catching files like this; all 5 become `queryKeys.tournaments.bracket(tournamentId)`.

---

### Dual manager/token-viewer keys (role: component + hook, request-response)

**Analog:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:45-53` paired with `frontend/src/features/player-view/usePlayerView.ts:1-18`:
```typescript
// PlayerDetailPage.tsx:45-53
const statsQuery = useQuery({
  queryKey: isManager ? ['player-detail', 'stats', playerId] : ['player-view', 'stats', token],
  queryFn: () =>
    isManager
      ? playerViewApi.getManagerStats(playerId)
      : playerViewApi.getStats(token!),
  enabled: !authLoading && (isManager || !!token),
  retry: false,
});

// usePlayerView.ts:4-10 — the SAME 'player-view' key is duplicated in a separate hook
export function usePlayerStats(token: string) {
  return useQuery({
    queryKey: ['player-view', 'stats', token],
    queryFn: () => playerViewApi.getStats(token),
    retry: false,
  });
}
```
CONTEXT.md's D-01/established-patterns explicitly calls out this manager-vs-token-viewer duality — the factory must expose **both** `queryKeys.players.detailStats(playerId)` and `queryKeys.players.viewStats(token)` as distinct functions (not collapsed), so both call sites resolve to the identical key array `['player-view','stats',token]` when a token is present — this is what keeps `usePlayerStats(token)` (used elsewhere) and `PlayerDetailPage`'s inline ternary from silently drifting into two different cache entries for the same data.

**NOTE — ternary-wrapped queryKey is a real idiom here (matters for the D-03 lint rule):** `PlayerDetailPage.tsx:46` and both card-stats sites in `PlayerTradingCard.tsx` (`token ? [...] : [...]`) write `queryKey:` as a `cond ? [...] : [...]` ternary. After migration these become factory calls, but the ESLint guardrail (below) MUST also catch a raw literal reintroduced into a ternary branch — see the ESLint section for the mandatory second selector.

---

### Compound/filtered keys (role: component, request-response)

**Highest-stakes analog (test-pinned):** `frontend/src/features/player-detail/PlayerTradingCard.tsx:121-132`:
```typescript
const { data: cardStats, isLoading, isFetching } = useQuery({
  queryKey: [
    'player-detail', 'card-stats', playerId, token ?? 'manager', activeTab,
    ...(activeTab === 'by-tournament' ? [...effectiveTournamentIds].sort() : []),
    ...(activeTab === 'by-season'     ? [...effectiveSeasons].sort()       : []),
  ],
  queryFn: () =>
    token
      ? playerViewApi.getStats(token, filterParams)
      : playerViewApi.getManagerStats(playerId, filterParams),
  enabled: !isEmptySelection,
});
```
`PlayerTradingCard.test.tsx:265-268,290-293` asserts on this exact array shape (`['player-detail','card-stats', playerId, token ?? 'manager', activeTab, ...sortedIds]`) via `queryClient.setQueryData(cardStatsKey, ...)`. The factory function (e.g. `queryKeys.players.cardStats(playerId, token, activeTab, tournamentIds, seasons)`) must reproduce this **exact spread order and content** — sort-then-spread for whichever of tournamentIds/seasons is active, nothing for the other, `token ?? 'manager'` literal at index 3. `activeTab` is typed `'all-time' | 'by-season' | 'by-tournament'` (no 'overall'). Do not reorder or the pinned test goes red.

**Sibling analogs (same spread pattern, not test-pinned):**
- `frontend/src/features/stats/StatsPage.tsx:56-61` (`aggregate-stats`) and `77-82` (`position-breakdown`) — both spread `[...selectedTournamentIds].sort()` then `[...selectedSeasons].sort()` unconditionally (not gated by tab), unlike the card-stats key which gates by `activeTab`. Preserve this difference exactly (D-02: no behavior change) — do not make `StatsPage`'s keys tab-gated to "match" `PlayerTradingCard`'s pattern.
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx:34-39` (`player-stats`) — same sort-then-spread but only 2 optional segments (`tournamentIds`, `seasons`), no `tab` dimension.

---

## Shared Patterns

### `queryClient.invalidateQueries({ queryKey: ... })` call shape
**Source:** every mutation hook file above (unchanged).
**Apply to:** all hook and component files with `invalidateQueries` calls.
Only the value passed to `queryKey:` changes (literal array → `queryKeys.<ns>.<fn>(...)`); the `{ queryKey: ... }` wrapper object shape, `onSuccess` callback structure, and `useQueryClient()` usage are untouched by this phase.

### `useQuery({ queryKey: ..., queryFn: ... })` call shape
**Source:** every page/component file above (unchanged).
**Apply to:** all `useQuery` call sites.
Same substitution scope as above — only the `queryKey:` value changes.

### ESLint flat-config rule addition (D-03)
**Source:** `frontend/eslint.config.js` (full file, 32 lines) — the `rules:` block at lines 20-31 is where the new `no-restricted-syntax` entry goes, inside the existing `files: ['**/*.{ts,tsx}']` config object (so it applies repo-wide by default).
```javascript
// frontend/eslint.config.js:20-31 (current)
rules: {
  '@typescript-eslint/no-unused-vars': ['error', { ... }],
  'react-hooks/set-state-in-effect': 'off',
  'react-hooks/refs': 'off',
  'react-hooks/incompatible-library': 'off',
},
```
No in-repo precedent exists for `no-restricted-syntax` (it is a new rule to this config) — it must ban ArrayExpression literals used as `queryKey` values. Use **TWO selectors** (a single one is insufficient — see below), each carrying the same message:

1. `"Property[key.name='queryKey'] > ArrayExpression"` — direct literal, e.g. `useQuery({ queryKey: ['x'] })` / `invalidateQueries({ queryKey: ['x'] })`.
2. `"Property[key.name='queryKey'] > ConditionalExpression > ArrayExpression"` — **ternary-wrapped literal in either branch**, e.g. `queryKey: cond ? ['a'] : ['b']`.

**Why selector 2 is mandatory:** the `>` direct-child combinator in selector 1 does NOT match an array literal nested inside a `ConditionalExpression`. This codebase uses exactly that ternary idiom today in `PlayerDetailPage.tsx:46` (`isManager ? [...] : [...]`) and twice in `PlayerTradingCard.tsx` (`token ? [...] : [...]`). With only selector 1, a future developer who reintroduces a raw literal into one ternary branch would pass `npm run lint` silently — that is precisely "how the original drift happened", so it defeats the point of D-03 (the user chose durable enforcement over review-only for this reason). **Verified:** the ConditionalExpression selector catches the ternary case with **zero false positives** against legitimate factory calls that pass array-literal ARGUMENTS (e.g. `queryKeys.stats.aggregate(tab, [], [])`) — those literals are arguments to a CallExpression, not the direct value/branch of a `queryKey:` property, so neither selector matches them.

D-03 requires exempting the factory module itself (`frontend/src/lib/queryKeys.ts`, where array literals are legitimate) — the flat-config way to do this is a **second config object** with `files: ['src/lib/queryKeys.ts']` and an *empty* override of the same rule (`'no-restricted-syntax': 'off'`), added as its own entry in the `defineConfig([...])` array (same pattern as the existing top-level `globalIgnores(['dist'])` entry at line 9, which is also a standalone array member rather than nested inside the `files: ['**/*.{ts,tsx}']` block).

### Comment-first documentation of non-obvious decisions
**Source:** `frontend/src/lib/queryClient.ts:4-16, 18-29` — every non-obvious branch has a block comment citing the decision ID (`D-04`, `D-10`, `D-11`, `D-13`, `D-14`, `W2`).
**Apply to:** `queryKeys.ts` (cite D-01/D-02 for the hierarchical shape choice and D-04 above the stats-key fix) and the ESLint rule addition (cite D-03).

## No Analog Found

None — every file in scope has a same-file "before" state as its own migration analog, and the factory/lint additions have documented in-repo style analogs (`queryClient.ts`, `eslint.config.js`) even though no prior hierarchical-key-factory or `no-restricted-syntax` rule exists in this codebase.

## Metadata

**Analog search scope:** `frontend/src/**` (all `.ts`/`.tsx` under `features/`, `lib/`), `frontend/eslint.config.js`.
**Files scanned:** 27 call-site files (via `grep -rl "useQuery\|useMutation\|invalidateQueries"`), 5 existing key-constant declarations, `queryClient.ts`/`queryClient.test.ts`, `eslint.config.js`, `PlayerTradingCard.test.tsx` (key-shape assertions).
**Pattern extraction date:** 2026-07-02
