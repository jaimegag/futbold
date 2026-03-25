---
status: partial
phase: 13-cup-round-capacity
source: [13-VERIFICATION.md]
started: 2026-03-25T04:05:00Z
updated: 2026-03-25T04:05:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. 3rd Place option appears in match form round dropdown for a CUP tournament
expected: Dropdown shows: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final — in that order
result: [pending]

### 2. Add match button disappears when Final has 1 match, reappears after deletion
expected: Button absent when round.matches.length >= CUP_ROUND_CAPACITY; present otherwise
result: [pending]

### 3. At-capacity rounds appear visually greyed out and cannot be clicked in the dropdown
expected: Radix SelectItem with disabled=true renders non-interactive and visually distinct
result: [pending]

### 4. Editing a match already assigned to a full round still allows saving to the same round
expected: That round is NOT greyed out when editing; form submits successfully
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
