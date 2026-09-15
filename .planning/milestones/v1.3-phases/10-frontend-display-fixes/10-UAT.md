---
status: complete
phase: 10-frontend-display-fixes
source: [10-01-SUMMARY.md]
started: 2026-03-21T00:00:00Z
updated: 2026-03-23T00:00:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Cup bracket shows team name (not "Us")
expected: Open a cup tournament that has match results in the bracket view. Match cards involving your team should display your team name (from VITE_TEAM_NAME, e.g. "Futbold FC") instead of the literal text "Us".
result: pass (was: issue — fixed; see Gaps)
reported: "Match card for a Final in a cup tournament show my team name correctly, but the other team name says 'Us'"
severity: major

### 2. League standings shows team name without "(us)" annotation
expected: Open a league tournament with standings. Your team's row should show your team name from VITE_TEAM_NAME. The "(us)" text annotation should be gone — the row is still visually identified by its highlighted background (bg-muted/50).
result: pass

### 3. Player form positions label is "Main positions"
expected: Open the Add Player or Edit Player dialog. The positions field label should read "Main positions" (not just "Positions").
result: pass (was: issue — fixed; see Gaps)
reported: "Form label is correct, but the Roster table 'Positions' column header also needs to be renamed to 'Main Positions'"
severity: minor

### 4. Stats default tab is "By Tournament" with correct order
expected: Open the Stats page. The active/default tab should be "By Tournament". The tab order left-to-right should be: By Tournament → By Season → All Time.
result: pass

## Summary

total: 4
passed: 2
issues: 2
pending: 0
skipped: 0

## Gaps

- truth: "Match cards involving your team should display your team name instead of the literal text 'Us'; opponent team name should never be labeled 'Us'"
  status: resolved
  reason: "User reported: Match card for a Final shows own team name correctly, but the other team name says 'Us' — condition is inverted"
  severity: major
  test: 1
  artifacts:
    - backend/src/main/java/com/futbold/tournament/TournamentService.java:231-234
  root_cause: |
    Backend null-homeAway branch (line 231-234) sets homeTeam="Us" but then isHome=false.
    This is contradictory: frontend reads isOurTeamHome:false and does NOT replace the
    literal "Us" string from homeTeam with teamName, so "Us" renders for the opponent slot.
    Fix: change `isHome = false` to `isHome = true` on line 234 (neutral/null = treat as home).
  missing: []

- truth: "The Roster table 'Positions' column header should be renamed to 'Main Positions' to match the form label"
  status: resolved
  reason: "User reported: Roster table column header still says 'Positions', not 'Main Positions'"
  severity: minor
  test: 3
  artifacts:
    - frontend/src/features/roster/columns.tsx:40
  root_cause: |
    columns.tsx line 40 has `header: 'Positions'` — was not updated when the form label
    was renamed. One-line fix: change to `header: 'Main Positions'`.
  missing: []
