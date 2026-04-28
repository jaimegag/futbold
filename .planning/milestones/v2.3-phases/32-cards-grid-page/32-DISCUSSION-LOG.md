# Phase 32: Cards Grid Page - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-26
**Phase:** 32-cards-grid-page
**Areas discussed:** Shared filter architecture, Card size in the grid, Navigation placement, Filter bar UX

---

## Shared Filter Architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Controlled props on existing component | Add optional filter props to PlayerTradingCard; card hides its own filter UI when controlled | ✓ |
| New CardGrid-specific component | Separate PlayerTradingCardDisplay with no filter UI; leave existing component untouched | |
| You decide | Claude picks the approach | |

**User's choice:** Controlled props on existing component

---

*Secondary question — secondary selector placement:*

| Option | Description | Selected |
|--------|-------------|----------|
| All filter state on CardsPage | Tab + season + tournamentId owned by page; all passed as controlled props to each card | ✓ |
| Tab on page, secondary selectors per-card | Page controls the tab; each card has its own season/tournament selector | |

**User's choice:** All filter state on CardsPage

---

## Card Size in the Grid

| Option | Description | Selected |
|--------|-------------|----------|
| Fill full column width | Cards expand to fill column width; aspect-[3/4] preserved | ✓ |
| Capped at max-w-xs, centered | Cards stay 320px max-width, centered in each column | |

**User's choice:** Fill full column width

---

## Navigation Placement

| Option | Description | Selected |
|--------|-------------|----------|
| After Stats | Roster → Tournaments → Matches → Stats → Cards → Import | ✓ |
| After Import (last) | Roster → Tournaments → Matches → Stats → Import → Cards | |

**User's choice:** After Stats

---

## Filter Bar UX

| Option | Description | Selected |
|--------|-------------|----------|
| Sticky | Filter bar stays pinned at top while scrolling the card grid | ✓ |
| Static | Filter lives at top of page, scrolls away | |

**User's choice:** Sticky

---

## Claude's Discretion

- Exact sticky CSS implementation
- Gap size between grid cells
- Page heading text
- Empty state when no active players
- Loading state (spinner vs skeleton)
- Default card sort order (jersey number ascending)

## Deferred Ideas

None mentioned during discussion.
