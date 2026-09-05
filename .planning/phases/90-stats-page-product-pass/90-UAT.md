---
status: complete
phase: 90-stats-page-product-pass
source: [90-VERIFICATION.md]
started: 2026-09-05T15:05:00Z
updated: 2026-09-05T16:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. 390px — all three tabs, no page-level horizontal scroll, card stack tappable, long names truncate
expected: Set Chrome viewport to ~390px wide, log in (admin/admin) against the reseeded futbold_demo backend, go to /stats, and check all three tabs (By Tournament, By Season, All Time): page body does not scroll horizontally (only the Actual Positions matrix container may scroll); AggregateStatsTable renders as a stack of tappable cards, not a table, and tapping a card opens the per-match breakdown dialog; a long player name is cut with an ellipsis and does not break the card layout.
result: pass

### 2. 390px — Top Performers visual weight and tie stacking
expected: Top Performers renders as cards with a large (44px) number per category, and where players are tied, each tied name is on its own line with its own avatar — never joined by commas.
result: pass

### 3. 390px — Actual Positions controls, Pitch grid, % + min mode, 14-column All-Time case
expected: The Matrix/Pitch and %/% + min segmented controls sit on one line beside the heading without wrapping awkwardly. Pitch view is a clean two-column grid with no page overflow and every dot (including the smallest) carries a readable position-code label. % + min adds a smaller minutes line under each non-zero percentage, and zero-minute cells still read 0% (not a dash). On the All Time tab all 14 position columns render in the matrix and it still scrolls only inside its own container.
result: issue
reported: "- Positions labels headers in the table should me in order: from defense to offense and from left to right\n- The pitch position bubbles should use the colors in the sketch, which match the colors for those position badges in the roster\n- When you toggle the mins, the font for the minutes should be the same color as the % number, currently is a shade of grey that's not very readable"
severity: major

### 4. 360px — repeat tests 1-3 at the narrower viewport
expected: Same behavior holds at 360px.
result: pass

### 5. Privacy gate (D-04) — no real player names anywhere
expected: Every player name visible during the whole check is a fabricated Riverbend FC name from the futbold_demo seed, never a real one.
result: pass

## Summary

total: 5
passed: 4
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-90-3a
  truth: "Position column headers in the matrix are ordered defense to offense, left to right"
  status: failed
  reason: "User reported: Positions labels headers in the table should me in order: from defense to offense and from left to right"
  severity: major
  test: 3
  note: "RESOLVED by D-13 (90-CONTEXT.md, post-UAT). D-03's ordering clause was never actually decided — its subject was capping, and ordering appears in none of the ten decision tables in 90-DISCUSSION-LOG.md. Static order: GK | LB LCB CB RCB RB | LM CDM CM CAM RM | LW ST RW. Depends on D-14 (LW/RW replace LWB/RWB)."
  artifacts: []
  missing: []

- gap_id: G-90-3b
  truth: "Pitch position bubbles use the sketch colors, matching the roster position-badge colors"
  note: "POSITION_GROUP and GROUP_CLASSES already exist in features/roster/PositionBadge.tsx (GK yellow, def blue, mid green, fwd red) — this is an import, not a new palette."
  status: failed
  reason: "User reported: The pitch position bubbles should use the colors in the sketch, which match the colors for those position badges in the roster"
  severity: cosmetic
  test: 3
  artifacts: []
  missing: []

- gap_id: G-90-3c
  truth: "In % + min mode the minutes figure uses the same color as the percentage number"
  status: failed
  reason: "User reported: When you toggle the mins, the font for the minutes should be the same color as the % number, currently is a shade of grey that's not very readable"
  severity: minor
  test: 3
  artifacts: []
  missing: []

- gap_id: G-90-3d
  truth: "The position vocabulary carries LW/RW (midfielders) rather than the redundant LWB/RWB"
  status: failed
  reason: "Surfaced during UAT triage of G-90-3a: operator did not want the wing-back codes Phase 70 added; they are redundant with LB/RB. Recorded as D-14."
  severity: major
  test: 3
  note: "Blocks G-90-3a — the static column order cannot be finalised against a vocabulary that is about to change. Real dev DB verified to hold ZERO LWB/RWB rows in both tables, so the V14 rename reinterprets no real data."
  artifacts: []
  missing: []
