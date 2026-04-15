# Phase 25: Top Performers Ties — Context

**Gathered:** 2026-04-12
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix `TopPerformersTable.tsx` so all players sharing the top goals or assists value are shown — not just the first one. No backend changes required; all `AggregateStat[]` data is already available client-side. The table structure (mini-table below main stats table, two category rows) is unchanged from Phase 19.

</domain>

<decisions>
## Implementation Decisions

### Tied Player Display

- **D-01:** When multiple players tie for top scorer or top assister, they appear in a **single row** with names **comma-separated** in the player name cell (e.g., "Messi, Ronaldo, Neymar").
- **D-02:** The stat value cell shows the shared value once (e.g., "5"), not repeated per player.

### Label Pluralization

- **D-03:** The category label **pluralizes** when 2+ players tie: "Top Scorer" → "Top Scorers", "Top Assister" → "Top Assisters". Single-leader case keeps singular form as today.

### Edge Cases

- **D-04:** If the top value for a category is 0 (no one has scored / assisted), that row is **hidden**. Matches the existing D-13 behavior from Phase 19 — section hidden when no meaningful stats to show.
- **D-05:** **No cap** on tied players shown. All players sharing the top value appear in the comma-separated list, regardless of count.

### Claude's Discretion

- Exact logic for extracting tied players (filter on `goals === maxGoals` / `assists === maxAssists`)
- Whether to sort the tied names alphabetically or preserve existing sort order

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing top performers implementation
- `frontend/src/features/stats/TopPerformersTable.tsx` — current component (only file that changes)
- `frontend/src/features/stats/StatsPage.tsx` — shows how `TopPerformersTable` is called (passes `aggregateStats`)

### Types
- `frontend/src/types/stats.ts` — `AggregateStat` type (has `playerName`, `goals`, `assists`)

### Phase 19 decisions that carry forward
- `.planning/milestones/v1.6-phases/19-unified-player-detail-top-performers/19-CONTEXT.md` — D-10 (mini-table position), D-11 (two rows), D-13 (empty state)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `TopPerformersTable.tsx` — existing 37-line component; replace single-player selection logic with tie-aware filter
- `AggregateStat[]` data — already sorted by goals desc from backend; all players present

### Established Patterns
- Current scorer logic: `data[0]` (first item, sorted by goals desc)
- Current assister logic: `[...data].sort((a, b) => b.assists - a.assists)[0]`
- Both need to become: find max value, filter all players matching that max, join names

### Integration Points
- No new props, hooks, or API calls needed — `data: AggregateStat[]` is already the right input

</code_context>

<specifics>
## Specific Ideas

- No specific references — decisions above fully define the behavior.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 25-top-performers-ties*
*Context gathered: 2026-04-12*
