---
status: complete
phase: 35-playertradingcard-bug-fixes
source: [35-01-SUMMARY.md]
started: 2026-05-17T01:40:00Z
updated: 2026-05-17T01:45:00Z
---

## Current Test

number: [testing complete]
awaiting: —

## Tests

### 1. BUG-03 — Manager and public token views use distinct cache entries
expected: Open the same player in both manager view (e.g. /players/{id} as a logged-in manager) and public token view (/players/{id}?token={token}) in two browser tabs. DevTools Network in each tab should show distinct API endpoints hit. Each tab renders its own stats — manager stats never bleed into the public view or vice versa.
result: pass

### 2. BUG-04 — No redundant secondary queries fired per card in grid mode
expected: Open /cards. Open DevTools → Network, clear it, then scroll through the grid. You should see ZERO requests to /api/stats/seasons or /api/tournaments coming from individual cards. (One request from the filter bar is expected — no per-card duplicates.)
result: pass

### 3. BUG-05 — Stats section dims briefly on tab switch
expected: Open a player's card in manager view (e.g. /players/{id}). Switch the filter tab (e.g. from "All Time" to a specific season). The stats section (wave graphic + goals/assists/appearances numbers) should briefly dim to ~50% opacity while the new numbers load, then return to full opacity. The photo, player name, and position badges above the wave should stay crisp and full opacity throughout.
result: pass
note: "Dim works correctly; loads fast so the effect is brief — expected behavior on fast connections"

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
