# Phase 115: Frontend Test Type-Checking & CI Proof - Pattern Map

**Mapped:** 2026-10-04
**Files analyzed:** 10 (1 new, 9 modified)
**Analogs found:** 10 / 10

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|------|------|-----------|----------------|-------|
| `frontend/tsconfig.test.json` (new) | config | build-time | `frontend/tsconfig.app.json`, `tsconfig.node.json` | exact |
| `frontend/tsconfig.json` | config | build-time | itself (add 3rd reference) | exact |
| `frontend/tsconfig.node.json` | config | build-time | itself (`include`) | exact |
| `features/roster/GetLinkDialog.test.tsx` | test | fixture | `features/tournament/TournamentTable.test.tsx` `make*()` | role |
| `features/player-detail/PlayerTradingCard.test.tsx` | test | fixture + mock cast | itself (`makeStats`) | exact |
| `features/player-view/MatchHistoryTab.test.tsx` | test | fixture | itself (`makeEntry`) | exact |
| `features/stats/StatsPage.test.tsx` | test | mock cast | `PlayerTradingCard.test.tsx` cast | exact |
| `features/tournament/TournamentPage.test.tsx` | test | fixture | itself (`makeTournament`) | exact |
| `features/tournament/TournamentTable.test.tsx` | test | fixture | itself (`makeTournament`) | exact |
| `lib/queryClient.test.ts` | test | import fix | other `import type` usages (`MatchHistoryTab.test.tsx:3`) | exact |

## Pattern Assignments

### `frontend/tsconfig.test.json` (config)

**Analog:** `frontend/tsconfig.app.json` (lines 1-35) and `tsconfig.node.json`. Leaf shape: own `tsBuildInfoFile` under `node_modules/.tmp/`, `noEmit`, no `files`.

Relevant parent facts: `types: ["vite/client"]` (line 8), `include: ["src"]` (33), `exclude: ["src/**/*.test.ts", "src/**/*.test.tsx"]` (34). `types` in a child REPLACES the parent's array rather than merging, so list `vite/client` again. Parent `paths`/`baseUrl: "."` resolve relative to the parent config file, and both files sit in `frontend/`, so that is fine.

Intended shape (planner to verify jest-dom; tests already `import '@testing-library/jest-dom'` per D-03/discretion):
```json
{
  "extends": "./tsconfig.app.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.test.tsbuildinfo",
    "types": ["vite/client", "vitest/globals", "node"]
  },
  "include": ["src/**/*.test.ts", "src/**/*.test.tsx", "src/**/*.d.ts"],
  "exclude": []
}
```
Note: tsc `-b` needs `composite`/`noEmit` compat: the siblings use only `noEmit` + `tsBuildInfoFile` (inherited `noEmit: true`), so no `composite` is needed. `src/vite-env.d.ts` is covered by the `*.d.ts` glob. Check `src/**/*.d.ts` does not drag in app source that then triggers unused-local errors; drop it if so.

### `frontend/tsconfig.json`
Current lines 9-12:
```json
"references": [
  { "path": "./tsconfig.app.json" },
  { "path": "./tsconfig.node.json" }
]
```
Add `,\n  { "path": "./tsconfig.test.json" }`.

### `frontend/tsconfig.node.json` (D-08)
Line 25: `"include": ["vite.config.ts"]` -> `"include": ["vite.config.ts", "vitest.config.ts"]`.

### Mock casts (D-07) -- the 4 sites
CONTEXT says `as unknown as typeof <api>`, but the real sites are object-type casts of the imported api, not `as typeof`. Fix = insert `unknown`; keep the literal object type.

`player-detail/PlayerTradingCard.test.tsx` lines 64-72 (3 casts):
```ts
const mockPlayerViewApi = playerViewApi as {
  getManagerStats: ReturnType<typeof vi.fn>;
  getStats: ReturnType<typeof vi.fn>;
  getSeasons: ReturnType<typeof vi.fn>;
  getTournaments: ReturnType<typeof vi.fn>;
  getManagerTournaments: ReturnType<typeof vi.fn>;
};
const mockStatsApi = statsApi as { getSeasons: ReturnType<typeof vi.fn> };
const mockTournamentsApi = tournamentsApi as { getAll: ReturnType<typeof vi.fn> };
```
`stats/StatsPage.test.tsx` lines 24-29 (1 cast):
```ts
const mockStatsApi = statsApi as {
  getSeasons: ReturnType<typeof vi.fn>;
  getAggregateStats: ReturnType<typeof vi.fn>;
  getPositionBreakdown: ReturnType<typeof vi.fn>;
  getPlayerStatBreakdown: ReturnType<typeof vi.fn>;
};
```
Each becomes `X as unknown as { ... }`. Existing precedent for the double-cast idiom: `stats/StatsPage.test.tsx:84` `{ id: 1, name: 'Spring League' } as unknown as Tournament`, and `PlayerPitchView.test.tsx:21`.

### Type definitions (fields that are missing)
- `frontend/src/types/player.ts:8-15` `Player`: `id, name, jerseyNumber, positions: string[], photoUrl: string|null, active: boolean`.
- `frontend/src/api/playerView.ts:80-86` `PlayerInfo`: `id, name, jerseyNumber, photoUrl, positions: string[]`.
- `frontend/src/types/tournament.ts:1-11` `Tournament`: `id, name, format: 'LEAGUE'|'CUP', season, startDate, endDate, gameDuration, squadSize: number|null, isActive: boolean`.

### Fixture sites (no local factory for the Player literals; add fields inline per D-05/D-06)

`roster/GetLinkDialog.test.tsx` -- missing `positions`, `active` (7 errors from 3 literals + usages). Line 50 plus lines 552 and 711:
```ts
const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null };
const PLAYER_B = { id: 2, name: 'Other Player', jerseyNumber: 9, photoUrl: null };
```
Fix: append `positions: [], active: true`. Line 52 `typeof PLAYER` flows through automatically. No `make*()` exists here.

`player-detail/PlayerTradingCard.test.tsx` -- `PlayerInfo` missing `positions`. Literals at line 74 (`PLAYER`), 78 (inside `makeStats`), 458, and 791 (`PLAYER_TWO`):
```ts
const PLAYER = { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null };
function makeStats(goals: number): StatsResponse {
  return { player: { id: 1, name: 'Test Player', jerseyNumber: 7, photoUrl: null }, ...
```
Fix: add `positions: []`. Only the 2 flagged by tsc strictly need it; apply to all for consistency. Existing precedent with positions: `TournamentPage.test.tsx:78` `positions: ['ST']`.

`player-view/MatchHistoryTab.test.tsx` line 5: same literal, add `positions: []`. (Local factory is `makeEntry`, for `MatchEntry` only.)

`tournament/TournamentPage.test.tsx` lines 64-74, factory missing `squadSize`, `isActive`:
```ts
function makeTournament(id: number, name: string): Tournament {
  return { id, name, format: 'LEAGUE', season: '2026', startDate: null, endDate: null, gameDuration: null };
}
```
Fix: add `squadSize: null, isActive: false`. Model on the complete factory below.

`tournament/TournamentTable.test.tsx` lines 8-17 (complete reference factory; the 1 error is a "literal shape" issue elsewhere in the file, which `tsc` will name, so re-run to locate it, likely a literal missing `squadSize`):
```ts
function makeTournament(overrides: Partial<Tournament> & { id: number; name: string; startDate: string | null }): Tournament {
  return { format: 'LEAGUE', season: '2024', endDate: null, gameDuration: 90, isActive: false, ...overrides };
}
```
Note this factory itself lacks `squadSize`, so it is probably the error: add `squadSize: 9` (or `null`) before `...overrides`.

`lib/queryClient.test.ts` line 3 (TS1484, used only as a type at line 105 `{} as MutationFunctionContext`):
```ts
import { Query, Mutation, MutationFunctionContext } from '@tanstack/react-query';
```
Fix: `import { Query, Mutation, type MutationFunctionContext } from '@tanstack/react-query';` (or split into an `import type`; `MatchHistoryTab.test.tsx:3` uses the `import type { ... }` form).

## Shared Patterns
- No fixture edit may use `as any`, `@ts-expect-error` or loosen a type (D-06).
- Verification command for every step: `cd /Users/jaime/workspace/futbold/frontend && npx tsc -b`; final gate `npm run lint && npm run test && npm run build` (use `--no-file-parallelism` if vitest flakes).
- Red-check (D-09): add a bad type to one test, expect `tsc -b` non-zero naming it, revert; commit nothing from it.

## No Analog Found
None. (A scratch tsc probe from outside the repo cannot resolve `types`, so error counts must be re-derived in-repo after creating `tsconfig.test.json`, per D-10.)

## Metadata
**Analog search scope:** `frontend/tsconfig*.json`, `frontend/src/{types,api}`, the 7 test files
**Pattern extraction date:** 2026-10-04
