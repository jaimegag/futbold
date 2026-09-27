# Phase 108: Token View Header - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-26
**Phase:** 108-token-view-header
**Areas discussed:** Tournament-page headers, Player row layout, Team-name row, Browser proof & tests

---

## Tournament-page headers

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, same header everywhere | Consistent header; name h1-weight but non-h1 element on tournament pages | ✓ |
| Only /players/{id}?token= | Variant prop; tournament pages keep old muted line | |
| Yes, and allow two h1s | Same visual, `<h1>` everywhere | |

| Option | Description | Selected |
|--------|-------------|----------|
| Player row, like Tournaments | navLink always on player row | ✓ |
| Stays on the team row | Only the Tournaments button moves | |

**User's choice:** Same header everywhere (single h1 per page); `← My Card` moves to the player row.

---

## Player row layout

| Option | Description | Selected |
|--------|-------------|----------|
| Wrap to 2 lines | Name always in full; button shrink-0 | ✓ |
| Truncate with ellipsis | Inner-span truncate, one line | |

| Option | Description | Selected |
|--------|-------------|----------|
| Muted '#7' like manager | Identical to PlayerDetailPage.tsx:181 | ✓ |
| Bolder jersey | font-medium, not muted | |

| Option | Description | Selected |
|--------|-------------|----------|
| Vertically centered | items-center, like manager layout | ✓ |
| Top-aligned with the name | items-start | |
| You decide | | |

---

## Team-name row

| Option | Description | Selected |
|--------|-------------|----------|
| Keep font-semibold text-lg | Unchanged weight; only drop truncate | ✓ |
| Tone it down | text-base or muted | |

| Option | Description | Selected |
|--------|-------------|----------|
| Vertically centered | keep items-center | ✓ |
| Top-aligned | items-start | |
| You decide | | |

---

## Browser proof & tests

| Option | Description | Selected |
|--------|-------------|----------|
| Real + long stress name | Configured name + one-shot long VITE_TEAM_NAME | ✓ |
| Configured name only | | |

| Option | Description | Selected |
|--------|-------------|----------|
| Negative + role asserts | No truncate in team row; h1 role per page; navLink in player row; red-checked | ✓ |
| Minimal | h1 role assert only | |

| Option | Description | Selected |
|--------|-------------|----------|
| Skip UI-SPEC, go to plan | CONTEXT is the design contract | ✓ |
| Run /gsd-ui-phase 108 | Standard route | |

---

## Claude's Discretion

- Component API for the per-page heading element (D-02).
- Spacing between the team row and player row.

## Deferred Ideas

None.
