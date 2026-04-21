# Phase 29: Player UI Visual Redesign - Context

**Gathered:** 2026-04-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Two visual upgrades to the player detail experience:

1. **Position breakdown** in `/players/{id}` StatsTab — replace the plain `<ul>` list with horizontal progress bars colored by usage percentage.
2. **Trading card** (`PlayerTradingCard`) — replace the flat neutral slate background with a vivid red gradient and add a CSS wave/shape divider between the photo area and the stats row.

Both changes must render correctly in the manager view and in the external token (read-only) view.

</domain>

<decisions>
## Implementation Decisions

### Progress Bar — Color Scheme
- **D-01:** Use the red-scale gradient approach — higher usage % = darker red. Mirrors the existing `rgba(239,68,68,opacity)` pattern already used in `PositionBreakdownTable` and the trading card position badges. Scaling should be relative to the player's own max position (same logic as current `PositionBreakdownTable` per-row scaling).

### Progress Bar — Info Density
- **D-02:** Each bar shows: position label (left), colored bar (fills remaining width), percentage (right), and minutes count in muted text after the percentage. Layout: `GK  [=====] 80%  (320 min)`.

### Trading Card — Gradient Color
- **D-03:** Vivid red-themed gradient across all player cards: `red-700 → red-950` diagonal gradient. Text switches to white. Jersey number gets a gold/yellow accent treatment to pop against the dark red background.
- **D-04:** Position badges (which are already red-scale) need to remain legible on the red card background — planner should ensure badges use a light border or slightly different red range, or are rendered against a lighter sub-area so they stay readable.

### Trading Card — Structural Changes
- **D-05:** Add a CSS wave or diagonal clip-path divider between the photo/name/badges section and the stats row (GLS | AST | GP). Implementation can use an SVG wave `<path>`, a CSS `clip-path`, or a pseudo-element — Claude's discretion on the exact technique. The wave should visually separate the two sections and complement the red gradient.
- **D-06:** Keep the current card structure/content intact — photo, team logo (upper left), jersey number (upper right), player name, position badges, stats row. Only restyle + add the wave element.

### Claude's Discretion
- Exact wave shape (gentle sine wave vs sharper diagonal cut) — Claude decides what looks best with the red gradient.
- Whether the photo container border/styling needs to adapt for the darker background.
- Stats label color (currently `text-slate-500`) — adjust to readable contrast on dark red.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Components to Modify
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — trading card component; current gradient is `bg-gradient-to-br from-slate-100 to-slate-200`; has `redBadgeStyle()` helper function for position badges
- `frontend/src/features/player-view/StatsTab.tsx` — position breakdown section to replace with progress bars (currently a plain `<ul>` with position + minutes)

### Pattern References
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — reference for the red-scale opacity approach: `rgba(239, 68, 68, ${opacity / 100})` where opacity scales 10–70 relative to per-row max
- `frontend/src/features/roster/PlayerAvatar.tsx` — exports `PALETTE` and `initials` helpers

### CLAUDE.md Rules That Apply
- Position badge red-scale: use inline `rgba(239,68,68,opacity)` style — do NOT use Tailwind gradient classes
- Avatar colors in non-table context: `player.id % PALETTE.length`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `redBadgeStyle(t: number)` in `PlayerTradingCard.tsx` — maps normalized 0–1 to red-200→red-700; can be reused or extended for progress bar fill colors
- `PALETTE[player.id % PALETTE.length]` — avatar fallback color; not used for bars (red-scale chosen) but already imported in trading card

### Established Patterns
- Red-scale coloring: opacity-based `rgba(239,68,68,opacity)` is the codebase convention — do not deviate to Tailwind gradient classes
- Card aspect ratio: `aspect-[3/4]`, `max-w-xs`, `rounded-2xl` — keep these constraints; only internal styling changes
- Trading card text is currently `text-slate-900` — will need to flip to `text-white` for the dark red gradient

### Integration Points
- `StatsTab` is used by `PlayerDetailPage` — changes to `StatsTab` affect both manager view and external token view automatically (no separate routing needed)
- `PlayerTradingCard` is rendered in both manager and external paths in `PlayerDetailPage` — one change covers both views

</code_context>

<specifics>
## Specific Ideas

- Trading card gradient preview discussed: `red-700 → red-950` diagonal — vivid and saturated, not subtle
- Jersey number with gold/yellow accent was a specific detail requested alongside the red gradient
- Wave divider mockup: position between `[POS badges]` section and the `GLS | AST | GP` stats row

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 29-player-ui-visual-redesign*
*Context gathered: 2026-04-18*
