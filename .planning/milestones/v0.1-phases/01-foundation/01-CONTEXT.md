# Phase 1: Foundation - Context

**Gathered:** 2026-02-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Roster CRUD — manager can add, edit, and deactivate players. Includes player photo upload and the DB schema designed to support all 5 phases from day one (players, tournaments, matches, squads, stats with source tracking, player access tokens).

New capabilities (stats display, match management, import) belong in later phases.

</domain>

<decisions>
## Implementation Decisions

### Roster Display
- Table layout (not cards) — rows with columns for easy scanning of large squads
- Columns: photo thumbnail, jersey number, name, position badges
- Default sort: by jersey number ascending
- Deactivated players shown inline with a visual indicator (greyed out row or badge) — always visible, not hidden
- Row actions: Edit, Deactivate, View stats (quick link to that player's stats page)

### Position Handling
- Players can have multiple positions (e.g. CB and LB)
- Predefined list of standard soccer positions (GK, CB, LB, RB, CDM, CM, CAM, LW, RW, ST) with option to add custom positions
- No primary position distinction — all positions are equal
- Positions displayed as badges/tags in the roster table
- Position badges are color-coded by position group: GK=yellow, defenders=blue, midfielders=green, forwards=red

### Photo Handling
- Fallback when no photo: initials avatar — colored circle with player's initials (e.g. "JG")
- Photo upload only available inside the add/edit player form (not quick-click from table)
- Photos displayed as circles (consistent with initials avatar fallback)

### Claude's Discretion
- Exact color values for position badge groups
- Initials avatar background color assignment (random from palette, or consistent per player)
- Form layout and field ordering within add/edit player form
- Error states and validation messages

</decisions>

<specifics>
## Specific Ideas

- Position badges should be color-coded by group for quick visual scanning — GK/DEF/MID/FWD distinction at a glance
- Deactivated players remain visible with a visual indicator rather than disappearing — manager keeps historical context

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-02-27*
