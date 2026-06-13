# Phase 44: Multi-Select Filters - Context

**Gathered:** 2026-06-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Let the manager select **multiple** tournaments or seasons in the existing filters and see **combined** stats across all selections, on three surfaces:
1. **Stats page** — By Tournament and By Season filters (`StatsPage.tsx`)
2. **Cards page** — the shared sticky filter bar that drives every card (`CardsPage.tsx`)
3. **Player detail card** — the per-card stats selector in controlled and self-managed modes (`PlayerTradingCard.tsx`)

Aggregation is **combined totals** (goals/assists/minutes sum additively; no double-counting since each match belongs to exactly one tournament). Backend stat queries move from single optional `tournamentId`/`season` to list-based filtering.

**In scope:** the four selectors above (FILT-01..04), a count indicator (FILT-05), and correct combined aggregation incl. recomputed derived metrics (FILT-06).
**Out of scope:** the public read-only player token view (deferred), saved/persisted filter sets (deferred), per-tournament side-by-side comparison tables (out of scope per REQUIREMENTS.md).
</domain>

<decisions>
## Implementation Decisions

### Control style
- **D-01:** Use a **checkbox dropdown** (Radix Popover + checkbox list) as a single reusable multi-select component, applied across all four selectors. No shadcn multi-select exists today; this is closest to the current `Select` footprint and fits the narrow 357px trading card. Reject inline chips (eats horizontal space, awkward in card) and searchable/command multi-select (more to build, heavier in card) for this phase.
- **D-02:** Follow the established Radix Select full-width wrapper pattern (CLAUDE.md) — wrapper div carries responsive width, trigger uses `w-full`.

### Selection affordances
- **D-03:** Trigger shows a **count indicator** — single selection shows the name; multiple shows "N selected" (satisfies FILT-05). Always present.
- **D-04:** Include **Select all** and **Clear** controls inside the open dropdown. (User also picked "Just checkboxes," which is mutually exclusive with these — resolved as: ship the full affordance set with the count always shown.)

### Default & empty state
- **D-05:** Keep the current **default-to-first-item** behavior (`effectiveX = selected ?? first`). On initial render the first tournament/season is selected.
- **D-06:** When the user deselects everything, show an **empty table with a "Select one or more…" prompt** — not "show all" (the All Time tab already covers the no-filter view). The existing All Time tab stays as-is (no filter, not multi-select).

### Derived metrics with mixed game durations (FILT-06)
- **D-07:** **Min/Game** (`mins / apps`) always combines normally across selections — duration-independent.
- **D-08:** **%Min** uses a **weighted per-tournament denominator**: `%Min = totalMins / Σ(appsᵢ × gameDurationᵢ)` summed over each selected tournament. This requires the backend to roll up the denominator per tournament rather than using a single tournament's `gameDuration` (current `StatsService.getAggregateStats` reads one tournament's duration — must change). %Min remains a By-Tournament-tab metric.

### Claude's Discretion (implementation — planner/researcher decides)
- **API contract:** move query params from `tournamentId` / `season` to list params (`tournamentIds` / `seasons`). Repeated-param vs CSV encoding is the planner's call; mirror the existing `URLSearchParams` builder in `frontend/src/api/stats.ts`.
- **JPQL rewrite:** change `(:tournamentId IS NULL OR m.tournament.id = :tournamentId)` to an IN-clause form in `findAggregateStats` and `findPositionBreakdown`. Handle the **empty/null list** case (Hibernate `IN (:empty)` pitfall) — preserve the "null/empty = no filter" semantics or short-circuit to the empty-prompt path on the frontend.
- **Weighted %Min rollup:** add a per-tournament (apps, gameDuration) breakdown to the aggregate query/service so the weighted denominator can be computed; keep the rounding convention already in `getAggregateStats` (round to 1 decimal).
- **TanStack query keys:** make keys array-aware (stable serialization of the selected-IDs list) so caches don't collide; preserve the `card-stats` + token discriminant rule for `PlayerTradingCard` (CLAUDE.md / Phase 35).
- **Position breakdown:** `getPositionBreakdown` / `findPositionBreakdown` take the same list-filter treatment so the position table stays consistent with the aggregate table.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external ADRs/specs for this phase — requirements and decisions are captured here and in REQUIREMENTS.md. Key in-repo touchpoints:

### Requirements
- `.planning/REQUIREMENTS.md` — FILT-01..06 (v2.8 Stats & Cards Filtering)
- `.planning/ROADMAP.md` §"Phase 44" — goal, success criteria, technical note on IN-clause / no double-counting

### Project conventions
- `CLAUDE.md` — Radix Select full-width wrapper pattern; `z.number()`+`valueAsNumber`; TanStack Query invalidation; `card-stats` queryKey + token discriminant; `open` in useEffect deps for dialogs
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/select.tsx` — current shadcn Radix Select; the new multi-select checkbox dropdown is a sibling component (Popover-based). Check whether `popover`/`command`/`checkbox` primitives already exist under `components/ui/`.
- `frontend/src/api/stats.ts` — `getAggregateStats` / `getPositionBreakdown` already build query strings via `URLSearchParams` filtering nullish values; extend to arrays.
- `PlayerTradingCard.tsx` — already supports controlled mode via optional prop presence (`controlledTournamentId`, `controlledSeason`); extend to plural (`controlledTournamentIds` / `controlledSeasons`) keeping the `undefined = self-managed` semantics.

### Established Patterns
- **Single-ID optional filter:** `(:param IS NULL OR ... = :param)` JPQL across `findAggregateStats`, `findPositionBreakdown`, `findByPlayerIdWithMatchFiltered`. New pattern = IN-clause with empty handling.
- **`effectiveX = selected ?? first[0]`** default selection in both `StatsPage` and `CardsPage`. With multi-select, `selected` becomes an array; default = `[first.id]`.
- **Derived-metric computation in service, not query:** `StatsService.getAggregateStats` computes Min/Game and %Min in Java from query rows — the weighted-%Min change lives here, not in JPQL.
- **CardsPage passes controlled props to each `PlayerTradingCard`** — multi-select state lives in CardsPage and is forwarded as arrays.

### Integration Points
- Backend: `StatsService.getAggregateStats` / `getPositionBreakdown`, `PlayerMatchStatRepository.findAggregateStats` / `findPositionBreakdown`, and the stats controller endpoints (`/api/stats`, `/api/stats/position-breakdown`).
- Frontend: `StatsPage.tsx` (season + tournament selectors, both queries), `CardsPage.tsx` (shared filter bar + per-card props), `PlayerTradingCard.tsx` (controlled + self-managed stats selector), `frontend/src/api/stats.ts` (param encoding), `frontend/src/types/stats.ts` (param/response types).
- `AggregateStatsTable.tsx` consumes `showMinPerGame` / `showPctMinutes` flags — confirm these still gate correctly under multi-tournament selection.
</code_context>

<specifics>
## Specific Ideas

- Count indicator wording: single = the item's name; multiple = "N selected".
- Empty-state copy: a "Select one or more…" prompt where the table would render.
- %Min must be the **weighted** combination, not an average of per-tournament percentages — this is the explicit FILT-06 correctness bar.
</specifics>

<deferred>
## Deferred Ideas

- **Multi-select on the public player token view** — deferred (Future Requirements in REQUIREMENTS.md); this phase covers manager-facing surfaces only.
- **Saved/persisted filter sets** — deferred (Future Requirements).
- **Per-tournament side-by-side comparison view** — out of scope (this milestone is combined totals only).
</deferred>

---

*Phase: 44-multi-select-filters*
*Context gathered: 2026-06-13*
