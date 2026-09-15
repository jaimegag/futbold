---
status: complete
phase: 90-stats-page-product-pass
source: [90-VERIFICATION.md]
started: 2026-09-05T15:05:00Z
updated: 2026-09-06T16:20:00Z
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
result: pass
reported: "- Positions labels headers in the table should me in order: from defense to offense and from left to right\n- The pitch position bubbles should use the colors in the sketch, which match the colors for those position badges in the roster\n- When you toggle the mins, the font for the minutes should be the same color as the % number, currently is a shade of grey that's not very readable"
severity: major
resolved: 2026-09-06
resolution: "Re-checked live at a real 386px layout width (same-origin iframe; Chrome clamps windows at 500px). All three reported items confirmed fixed and shown to the operator as screenshots, who replied: 'All looks good in terms of addressing the issues reported.' Column order = GK | LB LCB CB RCB RB | LM CDM CM CAM RM | LW ST RW across all three tabs, all 14 columns on All Time; 37/37 sampled cells render the minutes figure in the percentage's own computed colour; pitch bubbles group-coloured (gk amber / def blue / mid green / fwd red). Noted at re-check: bubble hues match the roster badges by hue family and by sketch provenance, NOT by exact value \u2014 the pitch uses the sketch's hex (#2563eb etc.) while the roster badges use Tailwind v4 OKLCH tokens, and v4 shifted the palette. Operator saw the comparison and accepted."


### 4. 360px — repeat tests 1-3 at the narrower viewport
expected: Same behavior holds at 360px.
result: pass

### 5. Privacy gate (D-04) — no real player names anywhere
expected: Every player name visible during the whole check is a fabricated Riverbend FC name from the futbold_demo seed, never a real one.
result: pass

### 6. Pitch bubble label legibility at high percentages (raised 2026-09-06, post-fix)
expected: The position-code label inside a pitch bubble stays readable at every percentage, including a player's primary position.
result: pass
reported: "Higher % makes the bubble bigger but also changes the color to a darker/bolder tone of the group color. On those darker/deeper colors, the font is harder to read. I'm wondering if we should keep the group color static, and just make the bubble bigger/smaller based on the %"
severity: minor
resolved: 2026-09-06
resolution: "Closed by plan 90-08 (D-15, commit 9c897a4) — DOT_ALPHA = 0.55 static, size as the sole percentage encoding. Label contrast at max %: def 3.90 -> 8.44, fwd 4.17 -> 7.85 (AA small text bar is 4.5:1). Verified live at 386px: exactly four distinct fills page-wide, sizes still 22.9px-47px. Operator re-tested independently at http://localhost:5173/stats and replied: \'pitch bubble colors look good\'."

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-90-3a
  truth: "Position column headers in the matrix are ordered defense to offense, left to right"
  status: resolved
  reason: "User reported: Positions labels headers in the table should me in order: from defense to offense and from left to right"
  severity: major
  test: 3
  note: "RESOLVED by D-13 (90-CONTEXT.md, post-UAT). D-03's ordering clause was never actually decided — its subject was capping, and ordering appears in none of the ten decision tables in 90-DISCUSSION-LOG.md. Static order: GK | LB LCB CB RCB RB | LM CDM CM CAM RM | LW ST RW. Depends on D-14 (LW/RW replace LWB/RWB)."
  artifacts: []
  missing: []

- gap_id: G-90-3b
  truth: "Pitch position bubbles use the sketch colors, matching the roster position-badge colors"
  note: "POSITION_GROUP and GROUP_CLASSES already exist in features/roster/PositionBadge.tsx (GK yellow, def blue, mid green, fwd red) — this is an import, not a new palette."
  status: resolved
  reason: "User reported: The pitch position bubbles should use the colors in the sketch, which match the colors for those position badges in the roster"
  severity: cosmetic
  test: 3
  artifacts: []
  missing: []

- gap_id: G-90-3c
  truth: "In % + min mode the minutes figure uses the same color as the percentage number"
  status: resolved
  reason: "User reported: When you toggle the mins, the font for the minutes should be the same color as the % number, currently is a shade of grey that's not very readable"
  severity: minor
  test: 3
  artifacts: []
  missing: []

- gap_id: G-90-3d
  truth: "The position vocabulary carries LW/RW (midfielders) rather than the redundant LWB/RWB"
  status: resolved
  reason: "Surfaced during UAT triage of G-90-3a: operator did not want the wing-back codes Phase 70 added; they are redundant with LB/RB. Recorded as D-14."
  severity: major
  test: 3
  note: "Blocks G-90-3a — the static column order cannot be finalised against a vocabulary that is about to change. Real dev DB verified to hold ZERO LWB/RWB rows in both tables, so the V14 rename reinterprets no real data."
  artifacts: []
  missing: []

- gap_id: G-90-3e
  truth: "A pitch bubble's position-code label stays readable at every percentage, including the player's primary position"
  status: resolved
  resolved_by: "plan 90-08 (D-15), commit 9c897a4 — operator-confirmed in their own browser 2026-09-06"
  reason: "User reported: Higher % makes the bubble bigger but also changes the color to a darker/bolder tone of the group color. On those darker/deeper colors, the font is harder to read. I'm wondering if we should keep the group color static, and just make the bubble bigger/smaller based on the %"
  severity: minor
  test: 6
  note: |
    MEASURED, not asserted. WCAG contrast of the near-black label against the composited fill, at
    the 7-8.5px label size (so AA small text, 4.5:1, is the applicable bar):
      alpha 1.0 (max %):  def 3.90 FAIL | fwd 4.17 FAIL | mid 6.12 pass | gk 6.86 pass
      alpha 0.55 static:  def 8.44      | fwd 7.85      | mid 10.35      | gk 11.14
    The failing bubbles are the LARGEST ones - a player's primary position, the most important
    label on the card.
    ROOT CAUSE: `alpha = 0.34 + (pct/rowMax) * 0.66` was authored in the sketch when the dots were
    MONOCHROME RED, where alpha was the only colour channel and genuinely carried the data. G-90-3b
    replaced that with group colour and nobody re-evaluated the ramp beneath it. The sketch's own
    "What to Avoid" already names label legibility as a priority; the ramp undermines it from the
    other side. The ramp's stated rationale ("same per-row rule as the matrix, so the two views stay
    consistent") had already broken when the pitch went group-coloured while the matrix kept red.
    NOTHING IS LOST by dropping the alpha channel: size still encodes the percentage, the % is
    printed inside bubbles >=34px, and the tooltip carries exact minutes and percentage.
    CAVEAT on the proposal as worded: a static colour at FULL strength keeps the defect (that is the
    3.90/4.17 row). Static must be at a reduced alpha - 0.55 recommended (worst group 7.85:1).
  artifacts:
    - path: "frontend/src/features/stats/PositionBreakdownTable.tsx"
      issue: "PitchView alpha ramp (`const alpha = 0.34 + (entry.pct / denom) * 0.66`) drives label contrast below AA for def and fwd at high percentages"
  missing:
    - "Replace the per-row alpha ramp with a constant group-colour alpha (0.55), keeping `size` as the sole percentage encoding"
    - "Update the sketch reference note so the retired ramp is not reintroduced from stats-position-view.md"
