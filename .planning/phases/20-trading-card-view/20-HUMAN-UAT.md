---
status: partial
phase: 20-trading-card-view
source: [20-VERIFICATION.md]
started: 2026-04-01T00:00:00.000Z
updated: 2026-04-01T00:00:00.000Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Manager card view — full visual/interaction flow
expected: Toggle button visible next to Edit/Get Link. Clicking it shows a dark gradient portrait card with: team logo upper-left, jersey number upper-right, photo circle (or initials on palette color), player name, red-scale position badges, divider, GLS/AST/GP stats. Stats selector defaults to All Time; switching to By Season or By Tournament shows a second dropdown and updates stats. Clicking the toggle again returns to tabs view.
result: [pending]

### 2. External user card view — token URL in incognito
expected: Card toggle button visible. Clicking it shows the trading card using the public `/api/player/{token}/stats?...` endpoint (no 401). All three filter tabs (All Time, By Season, By Tournament) work and update stats correctly.
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
