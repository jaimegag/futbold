# Phase 71: Roster Redesign - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-20
**Phase:** 71-roster-redesign
**Areas discussed:** Visual language, Positions display, Structure & density, Mobile & sketch plan, Row actions treatment

---

## Visual language — palette direction

| Option | Description | Selected |
|--------|-------------|----------|
| Brand-align (maroon/platinum) | Full dark maroon `#450a0a` + platinum `#b8b8c8` surface | |
| Light + maroon accents | Light shadcn/slate base + maroon/platinum accent touches (header, active-row tint, avatar rings) | ✓ |
| Keep clean, restructure only | Neutral slate look, no palette shift; energy on layout only | |

**User's choice:** Light + maroon accents
**Notes:** Preview chosen — "Current light table, but maroon accent bar on the header, subtle maroon active-row tint, platinum avatar rings. Scannable + on-brand."

## Visual language — avatar prominence

| Option | Description | Selected |
|--------|-------------|----------|
| Bigger, ringed avatar | Larger circular avatar with platinum/color ring, echoes card photo-zone | ✓ |
| Keep current small avatar | Leave avatar roughly as-is | |
| You decide during sketch | Leave open for sketch | |

**User's choice:** Bigger, ringed avatar
**Notes:** Ring/fill color must use `player.id % PALETTE.length` (card-style context), not `row.index`.

---

## Positions display — layout

| Option | Description | Selected |
|--------|-------------|----------|
| Keep two columns | Preferred Positions \| Actual Positions, side by side (Phase 70 status quo) | ✓ |
| One stacked cell | Merge into single Positions cell, preferred over actual | |
| You decide in sketch | Leave two-vs-one to sketch | |

**User's choice:** Keep two columns
**Notes:** Redesign only restyles the existing two columns.

## Positions display — gap cue

| Option | Description | Selected |
|--------|-------------|----------|
| Style contrast only | Rely on existing badge/chip visual distinction; no extra logic | ✓ |
| Highlight mismatches | Add cue when actual ∉ preferred (off-position hint) | |
| You decide in sketch | Explore both | |

**User's choice:** Style contrast only
**Notes:** No mismatch-diff logic; PositionBadge (gradient + ring) vs ActualRoleBadge chips already carry the distinction.

---

## Structure & density — header band

| Option | Description | Selected |
|--------|-------------|----------|
| Add summary band | Logo + active/inactive counts + position distribution above table | |
| Restyle header text only | Keep "Roster / N active" heading, restyled with maroon accent | ✓ |
| You decide in sketch | Let sketch propose | |

**User's choice:** Restyle header text only
**Notes:** No new summary widgets.

## Structure & density — row density

| Option | Description | Selected |
|--------|-------------|----------|
| Roomier rows | Taller rows, more breathing room for bigger avatar + two position cols | ✓ |
| Compact / current | Keep tight rows for scanning full roster | |
| You decide in sketch | Settle visually | |

**User's choice:** Roomier rows

---

## Mobile & sketch plan — mobile behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Card-stack on mobile | Rows reflow into stacked player cards below a breakpoint | |
| Keep horizontal scroll | Retain current `overflow-x-auto` table | |
| You decide in sketch | Explore in sketch | (via Other) |

**User's choice:** Other — "want to review and decide in sketch"
**Notes:** Mobile treatment (card-stack vs horizontal scroll) to be compared visually within the sketch, not locked up front.

## Mobile & sketch plan — sketch scope

| Option | Description | Selected |
|--------|-------------|----------|
| Desktop + mobile, ~2 variants | Sketch both platforms with variants before approval | |
| Desktop-first, mobile after | Approve desktop redesign first; mobile as follow-on detail | ✓ |
| You decide scope | Claude picks | |

**User's choice:** Desktop-first, mobile after

---

## Row actions treatment — presentation

| Option | Description | Selected |
|--------|-------------|----------|
| Overflow ⋯ menu | Collapse all actions into a dropdown per row | |
| Icon buttons inline | Compact icon buttons (pencil / link / power / trash) | (compare) |
| Keep inline text buttons | Current four text buttons, restyled | (compare) |

**User's choice:** Other — "I want to compare between the existing text buttons and the icon buttons"
**Notes:** Sketch must present text buttons vs icon buttons side by side; ⋯ overflow menu rejected.

## Row actions treatment — destructive guarding

| Option | Description | Selected |
|--------|-------------|----------|
| Keep confirm() + separate visually | Preserve confirm() guards; Delete last, destructive/red styling, separated | ✓ |
| Standard order, no separation | Keep guards but no visual isolation | |
| You decide | Keep guards, placement to discretion | |

**User's choice:** Keep confirm() + separate visually

---

## Claude's Discretion

- Exact accent placement/intensity within the D-01 palette.
- Exact avatar size / ring styling within "bigger, ringed."
- Exact roomier row height / padding.
- Badge/chip sizing in roomier rows (as long as gradient + `selected` ring conventions survive and ActualRoleBadge stays distinct).
- Number of sketch variants per comparison.
- Empty state and loading state styling (user opted not to discuss — restyle lightly to match).

## Deferred Ideas

- Summary/header band (logo + counts + position distribution) — declined this phase.
- Mismatch/off-position highlighting — declined this phase.
- Overflow ⋯ actions menu — rejected in favor of text-vs-icon comparison.
