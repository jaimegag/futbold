# Phase 20: Trading Card View — Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-31
**Phase:** 20-trading-card-view
**Areas discussed:** Card toggle entry point, Card stats selector, Card visual design, Photo fallback

---

## Card Toggle Entry Point

| Option | Description | Selected |
|--------|-------------|----------|
| Button in the player header | Card icon button next to Edit/Get Link; toggles table ↔ card view | ✓ |
| Extra tab alongside Stats/Match History | Third 'Card' tab in existing Tabs component | |
| Toggle switch / segmented control in header | Table/Card segmented control in header | |

**User's choice:** Button in the header. Same button toggles back to table view.
**Notes:** Toggle is local state (not URL-based). Manager-only.

---

## Card Stats Selector

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror Stats page: All Time / By Season / By Tournament | Three-mode selector with secondary dropdowns | ✓ |
| Flat list of all tournaments + seasons combined | Single dropdown with all items | |
| All Time only — no dropdown | Always shows career totals; descopes CARD-06 | |

**User's choice:** Mirror Stats page pattern.
**Notes:** Backend to add `?tournamentId=` and `?season=` params to `GET /api/players/{id}/view/stats`.

**Follow-up — data source:**
| Option | Description | Selected |
|--------|-------------|----------|
| Extend existing player endpoint with filter params | Add params to /api/players/{id}/view/stats | ✓ |
| Fetch from team stats endpoint and filter client-side | GET /api/stats?tournamentId=X and find player row | |

---

## Card Visual Design

| Option | Description | Selected |
|--------|-------------|----------|
| Dark gradient, FIFA-style | slate-900→slate-700 gradient, photo top, stats bottom | ✓ |
| Clean white / light card | White card with accent bar at top | |
| Specific style | User describes | |

**User's choice:** Dark gradient FIFA-style. Kept original decision.
**Revision:** Changed stats row from Goals/Assists/Minutes to **Goals/Assists/Games Played**.

**Follow-up — position display:**
| Option | Description | Selected |
|--------|-------------|----------|
| Primary position (most minutes) | Auto-derived from positionBreakdown | |
| All positions as badges with % time and gradient colors | All positions shown with % played, each badge has gradient background | ✓ |
| Main position from player record | Player's registered position | |

**Notes:** Jersey number on its own row, separate from position badges.

---

## Photo Fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Initials on PALETTE colored background | Large initials using existing PALETTE (consistent with roster avatars) | ✓ |
| Jersey number as focal point | Large jersey number in photo area | |
| Silhouette placeholder | Generic player silhouette SVG | |

**User's choice:** Initials on PALETTE color. Use `playerId % PALETTE.length` for deterministic color.

---

## Claude's Discretion

- Card dimensions / max-width
- Whether stats selector uses shadcn Select or custom tab buttons
- Exact gradient CSS for position badge colors
- Whether filter dropdowns reuse existing queries or fetch fresh

## Deferred Ideas

- Card image export / download
- Direct card share URL
- Card view for external (token) users
