---
status: testing
phase: 90-stats-page-product-pass
source: [90-VERIFICATION.md]
started: 2026-09-05T15:05:00Z
updated: 2026-09-05T15:05:00Z
---

## Current Test

number: 1
name: 390px — all three tabs, no page-level horizontal scroll, card stack tappable, long names truncate
expected: |
  No page-level horizontal scroll, card stack renders and is tappable, long names truncate cleanly.
awaiting: user response

## Tests

### 1. 390px — all three tabs, no page-level horizontal scroll, card stack tappable, long names truncate
expected: Set Chrome viewport to ~390px wide, log in (admin/admin) against the reseeded futbold_demo backend, go to /stats, and check all three tabs (By Tournament, By Season, All Time): page body does not scroll horizontally (only the Actual Positions matrix container may scroll); AggregateStatsTable renders as a stack of tappable cards, not a table, and tapping a card opens the per-match breakdown dialog; a long player name is cut with an ellipsis and does not break the card layout.
result: [pending]

### 2. 390px — Top Performers visual weight and tie stacking
expected: Top Performers renders as cards with a large (44px) number per category, and where players are tied, each tied name is on its own line with its own avatar — never joined by commas.
result: [pending]

### 3. 390px — Actual Positions controls, Pitch grid, % + min mode, 14-column All-Time case
expected: The Matrix/Pitch and %/% + min segmented controls sit on one line beside the heading without wrapping awkwardly. Pitch view is a clean two-column grid with no page overflow and every dot (including the smallest) carries a readable position-code label. % + min adds a smaller minutes line under each non-zero percentage, and zero-minute cells still read 0% (not a dash). On the All Time tab all 14 position columns render in the matrix and it still scrolls only inside its own container.
result: [pending]

### 4. 360px — repeat tests 1-3 at the narrower viewport
expected: Same behavior holds at 360px.
result: [pending]

### 5. Privacy gate (D-04) — no real player names anywhere
expected: Every player name visible during the whole check is a fabricated Riverbend FC name from the futbold_demo seed, never a real one.
result: [pending]

## Summary

total: 5
passed: 0
issues: 0
pending: 5
skipped: 0
blocked: 0

## Gaps
