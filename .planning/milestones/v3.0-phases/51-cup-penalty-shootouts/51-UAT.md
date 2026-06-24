---
status: complete
phase: 51-cup-penalty-shootouts
source: [51-VERIFICATION.md, 51-05-SUMMARY.md, 51-06-SUMMARY.md]
started: 2026-06-23
updated: 2026-06-23
note: Re-test after gap-closure fixes (plans 51-05, 51-06). Prior run (2 passed, 3 issues, 6 gaps) is in git history.
---

## Current Test

[testing complete]

## Tests

### 1. Penalty input live reveal + bracket auto-refresh (G1)
expected: Penalty inputs reveal on a tied cup knockout score (absent otherwise); after saving, the tournament/bracket view updates with no manual refresh.
result: pass

### 2. Penalty validation incl. empty fields (G2)
expected: Equal penalties show "Penalty scores must differ — a shootout always has a winner."; an EMPTY penalty field now shows the friendly "Enter both penalty scores or neither." (NOT "expected number, received NaN"); neither submits.
result: pass

### 3. Revert a saved shootout (G3)
expected: After saving penalties, you can revert: clearing BOTH penalty fields and saving removes them; and changing the regulation score to non-tied clears the recorded penalties (and the views reflect it).
result: pass

### 4. Match table notation (G4)
expected: The match list table renders penalties intertwined per team — "1 (3) : 1 (2)" — not "1 : 1 (3) : (2)".
result: pass

### 5. Bracket forms — guard, readability, tied hint (G5/G5-cosmetic/G6)
expected: In all bracket forms (inline edit, per-round add, new-round add): a half-filled penalty pair disables Save/Add with "Enter both penalty scores or neither."; equal penalties still disabled with "Pen scores must differ"; penalty input placeholders are readable (not clipped); a tied score with no penalties shows a non-blocking hint and Save stays enabled.
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
