# Phase 60: Centralize Frontend Query Keys - Context

**Gathered:** 2026-07-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Make a single `queryKeys` factory module the source of truth for every TanStack Query cache key in `frontend/src`, so a key change can never silently desync a mutation's invalidation from the query it's meant to refresh. Every `useQuery` / `useMutation` / `invalidateQueries` call that addresses a keyed cache entry goes through the factory — no raw string-array literals remain. This is a DX/refactor phase (DX-01); it does not add product features.

</domain>

<decisions>
## Implementation Decisions

### Factory shape
- **D-01:** Use a **hierarchical (TkDodo-style) factory** — a nested object grouped by feature namespace (e.g. `queryKeys.matches.all`, `queryKeys.matches.detail(id)`, `queryKeys.matches.squad(id)`, `queryKeys.players.all`, `queryKeys.players.detail(id)`, etc.). Chosen over a flat function map for discoverability and to match the standard TanStack convention as the app grows. All entries `as const`.

### Key hierarchy / invalidation behavior
- **D-02:** Keep keys **exact 1:1 with today's behavior**. The factory returns the same key arrays currently in use; invalidations stay explicit and per-key. This phase is purely mechanical centralization — it does NOT introduce prefix-based/partial invalidation or otherwise change runtime invalidation semantics. (The hierarchical shape leaves the door open to add prefix invalidation in a later phase if desired, but that is out of scope here.)

### Regression guardrail
- **D-03:** Add an **ESLint rule** (`no-restricted-syntax`, or equivalent) to `frontend/eslint.config.js` that flags any array-literal passed as a `queryKey` / to `invalidateQueries`, forcing all keys through the factory. This makes CI's lint gate block future drift automatically — the strongest durable enforcement, and it's the exact drift class that broke CI once. The rule must be scoped so the factory module itself (which legitimately contains the literals) is exempt.

### Fix surfaced desyncs
- **D-04:** When centralization surfaces a genuine key **desync** (an invalidation that currently hits nothing), fix it to the correct key as part of this phase — scoped to real desyncs only, not broader behavior changes.
  - **Known desync to fix:** `useImportMutations.ts:28` invalidates `['stats', data.matchId]`, but the stats table (`PlayerStatsTable.tsx`) queries `['match-stats', matchId]` via `MATCH_STATS_KEY`. The `['stats', ...]` invalidation is dead — route both through `queryKeys` so the import flow actually refreshes match stats. Watch for any other similar dead invalidations while migrating and fix them the same way.

### Claude's Discretion
- Exact factory namespace names and file location (recommend `frontend/src/lib/queryKeys.ts` — `src/lib/` already houses `queryClient.ts` and other shared infra).
- How compound/filtered keys (e.g. `StatsPage.tsx:56,77` filtered-stats keys; `PlayerTradingCard.tsx:122` card-stats key incl. `token ?? 'manager'`) are modeled as parameterized factory functions — preserve their current array contents exactly.
- Whether to migrate the existing exported constants (`MATCHES_KEY`, `TOURNAMENTS_KEY`, `MATCH_STATS_KEY`, `PLAYERS_KEY`, local `STANDINGS_KEY`) by re-pointing them at the factory vs. replacing call sites outright — either is fine as long as the factory is the single source.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement
- `.planning/REQUIREMENTS.md` §DX-01 — the source-of-truth requirement this phase satisfies.
- `.planning/ROADMAP.md` §"Phase 60" — goal + 4 success criteria.

### Enforcement config
- `frontend/eslint.config.js` — flat ESLint config; the guardrail rule (D-03) is added here.

No external ADRs/specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets (partial key constants already exist — consolidate these)
- `frontend/src/features/roster/usePlayerMutations.ts:5` — `PLAYERS_KEY = ['players']` (module-private).
- `frontend/src/features/match/useMatchMutations.ts:11` — `export const MATCHES_KEY = ['matches']`.
- `frontend/src/features/match/useStatsMutations.ts:5` — `export const MATCH_STATS_KEY = (matchId) => ['match-stats', matchId]`.
- `frontend/src/features/tournament/useTournamentMutations.ts:5` — `export const TOURNAMENTS_KEY = ['tournaments']`.
- `frontend/src/features/tournament/LeagueStandingsTable.tsx:28` — local `STANDINGS_KEY = ['standings', tournamentId]`.
- `frontend/src/lib/` — home for shared infra (`queryClient.ts` etc.); natural location for `queryKeys.ts`.

### Established Patterns
- One `use<Feature>Mutations.ts` hook file per feature; mutations `invalidateQueries` on success (per CLAUDE.md canonical CRUD pattern).
- Manager vs token-viewer duality: manager queries use `['player-detail', ...]`, token viewer uses `['player-view', ..., token]` (`PlayerDetailPage.tsx`, `usePlayerView.ts`, `PlayerTradingCard.tsx`). Factory must model both without collapsing them.

### Full inventory of key namespaces to migrate (~15)
`['players']`, `['player', id]`, `['player-detail', ...]`, `['player-view', ..., token]`, `['player-token', id]`, `['matches']`, `['match', id]`, `['squad', id]`, `['events', id]`, `['bracket', tournamentId]`, `['tournaments']`, `['tournament', id]`, `['standings', tournamentId]`, `['match-stats', id]`, `['stats-seasons']`, `['import-log']`, plus the dead `['stats', matchId]` (D-04) and the compound stats/card keys.

### Integration Points
- Every `queryKey:` and `invalidateQueries({ queryKey })` call site across `src/features/**` and `src/lib/**`.
- `PlayerTradingCard.test.tsx` already asserts on a specific card-stats queryKey shape (`['player-detail','card-stats',...,token ?? 'manager']`) — keep that key content stable so the test stays green (this test caught the last drift).

### Verification gate (CLAUDE.md rule — mandatory)
- `cd frontend && npm run lint && npm run test && npm run build` must be green before the phase is complete. `npm run lint` now also enforces D-03.

</code_context>

<specifics>
## Specific Ideas

- Factory shape reference: TkDodo's "Effective React Query Keys" hierarchical pattern (nested by namespace, `as const` throughout).

</specifics>

<deferred>
## Deferred Ideas

- **Prefix-based partial invalidation** (one `invalidate` refreshing a whole group of related caches, e.g. all of a match's derived queries) — explicitly out of scope for Phase 60 per D-02. The hierarchical shape enables it later; revisit as its own phase if the manual multi-invalidation in `useImportMutations` becomes a pain point.

</deferred>

---

*Phase: 60-centralize-frontend-query-keys*
*Context gathered: 2026-07-01*
