---
status: complete
phase: 10-frontend-display-fixes
source: [10-VERIFICATION.md]
started: 2026-03-23T00:00:00Z
updated: 2026-03-24T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Cup bracket shows team name (not "Us") — null homeAway path
expected: Open a cup tournament where a match record has homeAway=null. The match card should display your team name (from VITE_TEAM_NAME) in the home slot, never the literal text "Us".
result: pass

### 2. Roster table column header reads "Main Positions"
expected: Open the Roster page. The table column header for player positions should read "Main Positions" (not "Positions").
result: pass

## Summary

total: 2
passed: 2
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
