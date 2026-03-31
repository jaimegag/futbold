---
status: partial
phase: 19-unified-player-detail-top-performers
source: [19-VERIFICATION.md]
started: 2026-03-31T01:45:00.000Z
updated: 2026-03-31T01:45:00.000Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Manager dual-auth layout in browser
expected: Log in as manager, navigate to /players/{id} — AppNav appears at top; player name + jersey number shown; "Edit" and "Get Link" buttons visible and functional; Stats tab and Match History tab load real data.
result: [pending]

### 2. External token-auth read-only view
expected: Use "Get Link" to copy a share URL (/players/{id}?token={uuid}), open in incognito — standalone PlayerViewHeader appears (no AppNav, no Edit/Get Link buttons); Stats and Match History tabs load; no manager actions visible.
result: [pending]

### 3. Auth loading flash prevention
expected: Open /players/{id} as logged-in manager, observe before auth resolves — neutral spinner shown (not external layout); manager layout appears after auth check completes.
result: [pending]

### 4. Top performers filter reactivity
expected: On Stats page, switch between "By Tournament", "By Season", and "All Time" tabs — Top Scorer and Top Assister rows update to reflect the filtered dataset for each tab.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
