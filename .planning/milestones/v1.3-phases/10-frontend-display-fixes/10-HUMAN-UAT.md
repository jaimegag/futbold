---
status: partial
phase: 10-frontend-display-fixes
source: [10-VERIFICATION.md]
started: 2026-03-23T00:00:00Z
updated: 2026-03-23T00:00:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Cup bracket shows team name (not "Us") — null homeAway path
expected: Open a cup tournament where a match record has homeAway=null. The match card should display your team name (from VITE_TEAM_NAME) in the home slot, never the literal text "Us".
result: [pending]

### 2. Roster table column header reads "Main Positions"
expected: Open the Roster page. The table column header for player positions should read "Main Positions" (not "Positions").
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
