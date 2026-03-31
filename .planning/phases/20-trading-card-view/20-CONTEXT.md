# Phase 20: Trading Card View — Context

**Gathered:** 2026-03-31
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a trading card view to the player detail page at `/players/:id`. The manager can toggle between the existing table view (Stats + Match History tabs) and a new card view (portrait trading card). The card shows player info and stats filtered by a season/tournament selector. This is a manager-only feature — external token users see no toggle and no card view.

</domain>

<decisions>
## Implementation Decisions

### Card Toggle Entry Point

- **D-01:** A card icon button is added to the manager header row (alongside the existing Edit and Get Link buttons). Pressing it switches the page from table view to card view.
- **D-02:** The same button acts as a toggle — pressing it again returns to table view. No separate "back" control.
- **D-03:** The toggle is manager-only. External (token) users see neither the button nor the card view.
- **D-04:** Toggle state is local component state (not URL-based). Navigating away and back resets to table view.

### Card Stats Selector

- **D-05:** The card has a stats selector matching the Stats page pattern: **All Time / By Season / By Tournament**. When "By Season" is selected, a second Select lists available seasons. When "By Tournament", lists tournaments.
- **D-06:** Backend extends `GET /api/players/{id}/view/stats` with optional query params: `?tournamentId=` and `?season=`. No params = all-time aggregate (existing behavior preserved).
- **D-07:** Frontend card component fetches from the extended endpoint when a filter is selected. Uses TanStack Query with `queryKey` including the selected filter so it re-fetches on change.

### Card Visual Design

- **D-08:** Dark gradient FIFA-style portrait card. Background: diagonal gradient from `slate-900` to `slate-700`. Card has a fixed portrait ratio (roughly 2:3 or 3:4).
- **D-09:** Layout top to bottom:
  1. Player photo (top portion, centered, fills most of the card width)
  2. Player name (bold, light text)
  3. Jersey number on its own row (e.g. `#7`, smaller/muted)
  4. Position badges row — all positions the player has minutes for, each badge shows the position abbreviation + % of time (e.g. `MID 65%`, `FWD 35%`). Each badge has a distinct gradient color background.
  5. Horizontal divider
  6. Stats row: **Goals | Assists | Games Played** (3 columns, labeled GLS / AST / GP)
- **D-10:** Stats shown on the card are filtered by the currently selected context (All Time / By Season / By Tournament). Responding to the selector is mandatory.
- **D-11:** The position % is derived from `positionBreakdown` in the stats response — minutes per position divided by total minutes played.

### Photo Fallback

- **D-12:** When a player has no photo, the photo area shows the player's initials on a colored background using the existing `PALETTE` (same palette as roster avatars in `PlayerAvatar.tsx`). Use `row.index` modulo pattern is NOT applicable here (no table row) — use `playerId % PALETTE.length` for deterministic color assignment.

### Claude's Discretion

- Exact card dimensions / max-width — planner decides (portrait ratio must be visually clear)
- Whether the stats selector is a shadcn Select or custom tab buttons — planner decides (Select preferred for 3+ options)
- Exact gradient CSS values for position badge colors — executor decides (use distinct but harmonious colors from the dark palette)
- Whether tournaments and seasons are fetched fresh for the card or reused from existing queries in PlayerDetailPage — planner decides

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing player detail page (to be extended)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — manager layout to extend with toggle button and card view
- `frontend/src/api/playerView.ts` — `StatsResponse` type + `getManagerStats` (endpoint to extend with filter params)

### Backend stats service (to extend with filter params)
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — `GET /api/players/{id}/view/stats` endpoint to add query params
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` — `getPlayerStats(Player)` method to extend with optional tournamentId/season filter
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` — `findByPlayerIdWithMatch` (current) + `findAggregateStats(tournamentId, season)` (existing filtered query to adapt for per-player use)

### Avatar / palette pattern
- `frontend/src/features/roster/PlayerAvatar.tsx` — PALETTE array for fallback background colors

### Stats page (reference for selector pattern)
- `frontend/src/features/stats/StatsPage.tsx` — how tournament/season selector is implemented (pattern to replicate in card)
- `frontend/src/api/stats.ts` — `getSeasons()`, `tournamentsApi.getAll()` — reuse these to populate the card's filter dropdowns

### UI patterns
- `frontend/src/components/ui/` — shadcn/ui component library (Button, Select, Badge, etc.)
- `CLAUDE.md` — project coding conventions (shadcn new-york slate, TanStack Query, RHF+Zod patterns)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerAvatar.tsx` — PALETTE and initials fallback pattern to replicate for card photo fallback
- `statsApi.getSeasons()` and `tournamentsApi.getAll()` — existing queries to populate filter dropdowns on the card
- `useAuth()` — already used in PlayerDetailPage to gate manager-only content

### Established Patterns
- TanStack Query with filter params in queryKey: `['player-detail', 'stats', playerId, tournamentId, season]`
- shadcn Select for dropdowns (used in StatsPage for season/tournament)
- `isManager = !!user` already gates the header action buttons — same pattern for the toggle button

### Integration Points
- `PlayerDetailPage.tsx` — add toggle button to manager header row; add card view branch below tabs section
- `PlayerViewController.java` — add `@RequestParam(required = false)` for `tournamentId` and `season`
- `PlayerViewService.getPlayerStats` — add optional filter params, adapt `findByPlayerIdWithMatch` → filtered version using `findAggregateStats` logic scoped to one player

</code_context>

<specifics>
## Specific Requirements

- Card stats row: **Goals | Assists | Games Played** (NOT minutes played)
- Position badges: show ALL positions with % time, each with its own gradient color background
- Jersey number on its own row, separate from position badges
- Dark gradient background (slate-900 → slate-700), FIFA/Panini aesthetic
- Stats selector mirrors Stats page: All Time / By Season / By Tournament with secondary selectors
- Toggle is a single button that switches table ↔ card (same button, no separate back control)
- Photo fallback: initials + PALETTE color using `playerId % PALETTE.length`

</specifics>

<deferred>
## Deferred Ideas

- Exporting / downloading the card as an image
- Sharing the card directly (separate share URL for card view)
- Card available to external (token) users

</deferred>

---

*Phase: 20-trading-card-view*
*Context gathered: 2026-03-31*
