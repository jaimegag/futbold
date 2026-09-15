---
status: complete
phase: 70-position-model
source: [70-01-SUMMARY.md, 70-02-SUMMARY.md, 70-03-SUMMARY.md, 70-04-SUMMARY.md, 70-05-SUMMARY.md]
started: 2026-07-19T00:00:00Z
updated: 2026-07-19T00:00:00Z
---

## Current Test

number: —
name: UAT complete
expected: |
  5/5 functional deliverables pass. The one gap (G-01 label inconsistency) was fixed inline
  and verified (frontend suite green). Phase 70 UAT passed.
awaiting: none

## Tests

### 1. Cold Start Smoke Test (V13 migration)
expected: Restart the backend. It boots cleanly, Flyway applies V13 (add_squad_size_to_tournaments) with no error, app loads, and existing tournaments get squad_size = 7.
result: pass

### 2. New position codes in the player form
expected: Open a player's Add/Edit form. The position selector now offers 14 codes including the new LWB, RWB, LCB, RCB — all rendered in the same blue "defender" color as CB/LB/RB. Selecting and saving them works.
result: pass

### 3. Squad Size selector on the tournament form
expected: Create a new tournament — there's a "Squad Size" selector (7 / 9 / 11) defaulting to 9. Editing an existing (legacy) tournament shows 7. Saving persists the choice.
result: pass

### 4. Actual Role column on the roster
expected: Open /roster. A new "Actual Role" column shows each player's top 2–3 actually-played positions (≥10% of their minutes) as neutral grey chips — visually distinct from the colored "Main Positions" badges. A player with no/low match minutes shows nothing in that column.
result: pass

### 5. Preferred Positions on the player detail page
expected: Open a player's detail page → Stats tab. A new "Preferred Positions" section (colored position badges) appears above the existing Position Breakdown bars. The trading card is unchanged from before.
result: pass (feature works; cross-view label inconsistency logged as a gap — see Gaps)

## Summary

total: 5
passed: 5
issues: 1
pending: 0
skipped: 0

## Gaps

### G-01: Inconsistent preferred/actual position labels across roster and player views
severity: low (cosmetic / UX consistency)
found_in: Test 4 + Test 5
detail: |
  The two views use different words for the same two concepts:
  * Preferred (manual): roster says "Main Positions", player detail says "Preferred Positions"
  * Actual (from minutes): roster says "Actual Role", player detail says "Position Breakdown"
  User wants a single aligned vocabulary of "preferred" vs "actual" across both views.
affected:
  * frontend/src/features/roster/columns.tsx (roster column headers "Main Positions" / "Actual Role")
  * frontend/src/features/player-view/StatsTab.tsx ("Preferred Positions" section heading)
  * frontend/src/features/player-view/PositionBars.tsx (the "Position Breakdown" heading)
  * frontend/src/features/stats/PositionBreakdownTable.tsx (manager Stats page "Position Breakdown" — aligned too, so it doesn't become the new odd-one-out)
status: resolved
resolution: |
  Aligned to a single vocabulary "Preferred Positions" / "Actual Positions" across all three
  surfaces (roster, player detail, manager Stats page). Heading-text only; component rendering/logic
  unchanged. Fixed in commit fix(70): align position labels. Frontend lint + 156 tests + build green.

