---
status: complete
phase: 13-cup-round-capacity
source: [13-VERIFICATION.md]
started: 2026-03-25T04:05:00Z
updated: 2026-03-25T04:05:00Z
---

## Current Test

[testing complete]

## Tests

### 1. 3rd Place option appears in match form round dropdown for a CUP tournament
expected: Dropdown shows: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final — in that order
result: pass

### 2. Add match button disappears when Final has 1 match, reappears after deletion
expected: Button absent when round.matches.length >= CUP_ROUND_CAPACITY; present otherwise
result: pass

### 3. At-capacity rounds appear visually greyed out and cannot be clicked in the dropdown
expected: Radix SelectItem with disabled=true renders non-interactive and visually distinct
result: pass (was: issue — fixed; see Gaps)
reported: "In the tournament view, when clicking on '+ Add additional match' the 'Round name' field is a text box instead of a drop down menu with the round options"
severity: major

### 4. Editing a match already assigned to a full round still allows saving to the same round
expected: That round is NOT greyed out when editing; form submits successfully
result: pass

## Summary

total: 4
passed: 3
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "Round dropdown in bracket's Add Match form shows a Select with round options, not a free-text input"
  status: resolved
  reason: "User reported: In the tournament view, when clicking on '+ Add additional match' the 'Round name' field is a text box instead of a drop down menu with the round options"
  severity: major
  test: 3
  artifacts:
    - frontend/src/features/tournament/CupBracketSection.tsx
  root_cause: "The 'Add additional match to new round' form at the bottom of CupBracketSection (line 144) uses a plain <Input placeholder='Round name'> instead of a <Select> with the 5 predefined CUP_ROUNDS options. The fix is to replace the Input with a Select showing available rounds (those not yet at capacity in the current bracket data)."
  missing:
    - Replace <Input placeholder="Round name"> on line 144 of CupBracketSection.tsx with a <Select> using CUP_ROUNDS options, filtering out rounds already at capacity
