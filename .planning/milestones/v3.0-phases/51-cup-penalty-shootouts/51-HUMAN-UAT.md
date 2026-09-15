---
status: complete
phase: 51-cup-penalty-shootouts
source: [51-VERIFICATION.md]
started: 2026-06-23
updated: 2026-06-23
note: Superseded by 51-UAT.md — all 5 items re-tested and passed (5/5) on 2026-06-23 after gap-closure fixes.
---

## Current Test

[superseded by 51-UAT.md — all 5 scenarios re-tested and passed]

## Tests

### 1. Penalty input live reveal (MatchDetailPage score form)
expected: Pen For / Pen Against inputs reveal as soon as both goal inputs show the same integer (and the match is a cup knockout — `round != null`); inputs are absent for league matches or non-tied scores
result: pass (superseded — re-tested and passed in 51-UAT.md (5/5, 2026-06-23))

### 2. Client-side Zod validation (score form)
expected: (a) filling only one penalty field shows "Enter both penalty scores or neither." on penaltyAgainst; (b) equal penalties show "Penalty scores must differ — a shootout always has a winner." on penaltyFor; neither case submits to the API
result: pass (superseded — re-tested and passed in 51-UAT.md (5/5, 2026-06-23))

### 3. Penalty notation across three surfaces
expected: match detail renders "2 (4) – 2 (3)" with a Win badge; MatchTable row shows "2 (4) : 2 (3)"; player match history shows "W 2 (4)–2 (3)"
result: pass (superseded — re-tested and passed in 51-UAT.md (5/5, 2026-06-23))

### 4. Bracket inline edit — winner highlight + notation
expected: penalty inputs reveal live on a tied score; Save is disabled with a "Pen scores must differ" warning when penalties are equal; valid unequal penalties save and the bracket bolds the penalty winner (home bold when homePenalty > awayPenalty) and shows "1 (5) : 1 (4)"
result: pass (superseded — re-tested and passed in 51-UAT.md (5/5, 2026-06-23))

### 5. Bracket "add to new round" form penalty inputs
expected: same live-on-tie reveal and equal-penalty guard as the per-round Add form; Add button disabled when penalties are equal; valid unequal penalties pass
result: pass (superseded — re-tested and passed in 51-UAT.md (5/5, 2026-06-23))

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
