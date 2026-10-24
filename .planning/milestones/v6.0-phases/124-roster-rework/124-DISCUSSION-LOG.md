# Phase 124: Roster Rework - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-18
**Phase:** 124-roster-rework
**Areas discussed:** What "appeared" means, Season tag shape, Action pills layout, Colored actual badges

---

## What "appeared" means

| Option | Description | Selected |
|--------|-------------|----------|
| Played minutes | Only matches with minutes_played > 0 | ✓ |
| Picked in squad | Any squad match, incl. the scheduled 2026-05-10 squad | |
| Squad, completed only | Squad of a COMPLETED match, minutes or not | |

| Option | Description | Selected |
|--------|-------------|----------|
| New player API field | Backend adds the value to GET /api/players | ✓ |
| Derive client-side | /roster fetches matches + squads and computes | |
| You decide | Planner picks | |

| Option | Description | Selected |
|--------|-------------|----------|
| Mar 21, 2026 | Short month + year | |
| 21 Mar 2026 | Day first | |
| Match existing app format | Whatever the app already uses | ✓ (resolved to `MMM d, yyyy`) |

| Option | Description | Selected |
|--------|-------------|----------|
| Small line on the card | Muted "Last: …" line on the mobile card | ✓ |
| Desktop only | Card stack unchanged | |

| Option | Description | Selected |
|--------|-------------|----------|
| Em dash, sorts last | "—" like TournamentTable; never-played at bottom both ways | ✓ |
| Truly blank, sorts last | Empty cell | |

---

## Season tag shape

| Option | Description | Selected |
|--------|-------------|----------|
| Own column | Narrow sortable column; tag on mobile card | ✓ |
| Tag beside the name | Chip after the name | |

| Option | Description | Selected |
|--------|-------------|----------|
| Just the season: 2025-26 | Stored season text | ✓ |
| Since 2025-26 | Self-describing prefix | |

| Option | Description | Selected |
|--------|-------------|----------|
| Earliest season text | Lowest non-null season string among squad tournaments | ✓ |
| Earliest match date | Earliest squad match's tournament season | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, any squad | Scheduled-match squads count | ✓ |
| Completed matches only | Only after a played match | |

| Option | Description | Selected |
|--------|-------------|----------|
| Joined | Says what the value means | ✓ |
| Season | Neutral | |
| First season | Most explicit | |

---

## Action pills layout

| Option | Description | Selected |
|--------|-------------|----------|
| Own row at card bottom | Pills on a row of their own (mockup previewed) | ✓ |
| Pills wrap under the name | Pills share the top row and wrap | |

| Option | Description | Selected |
|--------|-------------|----------|
| Outline pills, Delete red | rounded-full, thin border, divider before Delete | ✓ |
| Filled soft pills | Gray fill, light red Delete | |
| Text-only links | Labels separated by dots | |

| Option | Description | Selected |
|--------|-------------|----------|
| Label only | Word only | ✓ |
| Icon + label | Icon beside the word | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep confirm() as-is | No behavior change | ✓ |
| Replace with a dialog | shadcn confirm dialog | |

| Option | Description | Selected |
|--------|-------------|----------|
| Centered pills, centered header | Pills and header both centered | ✓ |
| Right-aligned pills, centered header | Pills flush right | |

---

## Colored actual badges

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse PositionBadge as-is | Light tint, colored text and border | ✓ |
| Solid fill per group | The `selected` variant | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep both | Top 3, 10% cutoff, minutes order | ✓ |
| Reorder to pitch order | GK→ST order | |

| Option | Description | Selected |
|--------|-------------|----------|
| You decide | Planner chooses wrap vs merge | |
| Merge into one badge | Delete ActualRoleBadge; drop `selected` variant | ✓ |

---

## Claude's Discretion

- Backend field names and query shape; desktop column order and widths; `PlayerRowActions` size
  prop; the CLAUDE.md "Position badges" prose fix.

## Deferred Ideas

None.
