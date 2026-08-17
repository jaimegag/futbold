---
status: testing
phase: 82-frontend-ux-fixes
source: [82-VERIFICATION.md]
started: 2026-08-17T22:05:00Z
updated: 2026-08-17T22:05:00Z
---

## Current Test

number: 1
name: Long tournament name does not distort mobile match-card height (UX-09)
expected: |
  On a narrow viewport at /matches, a match whose tournament name is 75+ characters renders its
  metadata line clipped on ONE line with an ellipsis, and the card is the same height as its
  neighbours. No wrapped second line.
awaiting: user response

## Tests

### 1. Long tournament name does not distort mobile match-card height (UX-09)
expected: On a narrow viewport at /matches, find a match whose tournament name is 75+ characters and confirm its metadata line renders clipped on ONE line with an ellipsis, and that the card is the same height as its neighbours. Card height matches neighbouring cards; no wrapped second line.
result: [pending]

### 2. Post-import back navigation returns to /import (UX-10, flagged assumption)
expected: Run a CSV import to completion, click "View Match", then click the back link on the resulting match-detail page. Back link returns to the import page (/import) — the plan's stated and accepted consequence of applying the generic D-03 rule with no special case for this entry path.
result: [pending]

### 3. Viewer sees no write controls on LeagueStandingsTable; manager sees all three (VIEW-06)
expected: Log in as a ROLE_VIEWER, open a LEAGUE tournament detail page, and confirm the standings table renders fully with no Edit, Del, or + Add team control; then log in as a ROLE_MANAGER and confirm all three appear and still work. Viewer sees full data, zero write controls; manager sees full data plus all three control groups, fully functional.
result: [pending]

### 4. All four match-detail entry paths return to their origin (UX-10)
expected: Walk all four match-detail entry paths and click back each time — tournament matches table (desktop row and mobile card) and cup bracket "View" link both return to the tournament page; /matches returns to /matches and still reads "← Matches". Then refresh the browser while on match detail and confirm the back link falls back to "← Matches" rather than breaking.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
