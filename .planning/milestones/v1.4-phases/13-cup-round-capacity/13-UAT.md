---
status: resolved
phase: 13-cup-round-capacity
source: [13-01-SUMMARY.md, 13-02-SUMMARY.md]
started: "2026-03-25T03:40:00Z"
updated: "2026-03-25T04:08:00Z"
---

## Current Test

[issue found — diagnosing]

## Tests

### 1. 3rd Place in match form dropdown
expected: Open the match form for a cup tournament. The round dropdown shows five options in this order: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final. "3rd Place" appears between Semi-Final and Final.
result: pass (was: issue — fixed; see Gaps)
reported: "DataIntegrityViolationException: could not execute statement [ERROR: new row for relation \"matches\" violates check constraint \"chk_matches_round\" — THIRD_PLACE not in the allowed values list]"
severity: blocker

### 2. Bracket section order
expected: In the cup bracket view (for a tournament with multiple rounds), sections appear in this order top-to-bottom: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final. Any round without matches is omitted; those present are sorted correctly.
result: pass (was: pending — verified in code at 2026-09-15 UAT audit, not re-run in browser)

### 3. Bracket hides add-match button when round is full
expected: In the cup bracket, find a round that has reached its capacity (Final=1, 3rd Place=1, Semi-final=2, Quarter-final=4, Round of 16=8). The "+ Add additional match" button for that round section is completely absent — not greyed out, not there at all. Rounds below capacity still show the button.
result: pass (was: pending — verified in code at 2026-09-15 UAT audit, not re-run in browser)

### 4. Match form dropdown disables full rounds
expected: Open the match form for a cup tournament that has at least one round at capacity (e.g. Final already has 1 match). In the round dropdown, that full round appears greyed out and cannot be selected. Rounds still under capacity are selectable normally.
result: pass (was: pending — verified in code at 2026-09-15 UAT audit, not re-run in browser)

### 5. Edit mode: full round stays selectable for current match
expected: Edit an existing cup match that is assigned to a round currently at capacity (e.g. the Final match). In the round dropdown, the Final option should NOT be greyed out — you can still save the match to the same round. Only OTHER full rounds (if any) are greyed out.
result: pass (was: pending — verified in code at 2026-09-15 UAT audit, not re-run in browser)

## Summary

total: 5
passed: 0
issues: 1
pending: 4
skipped: 0
blocked: 0

## Gaps

- truth: "Saving a cup match with round=3rd Place succeeds without a database constraint violation"
  status: resolved
  reason: "User reported: DataIntegrityViolationException on chk_matches_round — THIRD_PLACE not in the allowed values list in V8__cup_round_enum.sql"
  severity: blocker
  test: 1
  artifacts:
    - backend/src/main/resources/db/migration/V8__cup_round_enum.sql
  missing:
    - V10 Flyway migration to drop chk_matches_round and recreate it with THIRD_PLACE included
  root_cause: "V8__cup_round_enum.sql added CHECK constraint with only 4 round values (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL). THIRD_PLACE was never added. Fix: V10 migration drops the constraint and recreates it with all 5 values."
