---
status: complete
phase: 89-guard-right-sizing-corpus-precision-proportionality
source: [89-01-SUMMARY.md, 89-02-SUMMARY.md, 89-03-SUMMARY.md]
started: 2026-09-02T21:00:00Z
updated: 2026-09-02T21:20:00Z
---

## Current Test

[testing complete]

## Tests

### 1. expected_offenders() declares the exact offender-code set for every BYPASS_CORPUS id
expected: expected_offenders() declares the exact offender-code set for all BYPASS_CORPUS ids, with an exit-2 FATAL default for any undeclared id
result: pass
source: automated
coverage_id: D1
requirement: TEST-16
covering_tests: "failsafe-binding.test.sh (33/33 at plan time); bash 3.2.57 re-run; EXPECTED-OFFENDERS-OK structural check (48 comment-excluded branches + exit-2 default)"

### 2. Bypass driver loop asserts exact-set equality, order- and repeat-invariant
expected: Driver loop replaced with exact-set equality (BYPASS_MISMATCHED) using sort -u, so emission order and a repeated code do not red a healthy id
result: pass
source: automated
coverage_id: D2
requirement: TEST-16
covering_tests: "failsafe-binding.test.sh — wf-ryuk-job-level (the repeat/order-sensitive id) passes among all corpus ids"

### 3. require_parser() WR-01 — capability-probe FATAL surfaces both probe stderr captures
expected: The FATAL branch prints both probe stderr captures unconditionally and still reaches the recovery hint under set -euo pipefail
result: pass
source: automated
coverage_id: D3
requirement: TEST-16
covering_tests: "WR01-SHAPE-OK grep check (captures inside the if-branch, no test-and-echo compound, :-<none> defaults); stub-yq PATH-override run showing both stderr lines plus the 'Pin a known-good' hint"

### 4. D-89-05 negative control recorded with real captured output
expected: 89-VERIFICATION.md carries a real captured red run from a deliberately mis-declared id, plus a reverted green re-run for discrimination
result: pass
source: automated
coverage_id: D4
requirement: TEST-16
covering_tests: "89-VERIFICATION.md — captured red (32 passed, 1 failed) and green re-run (33 passed, 0 failed)"

### 5. BYPASS_CORPUS reduced 48 → 26 with zero rule-signature loss
expected: Corpus reduced to the operator-approved retirement list; the set of distinct declared offender sets after the reduction equals the set before it
result: pass
source: automated
coverage_id: D1
requirement: TEST-17
covering_tests: "failsafe-binding.test.sh (31/31); bash 3.2.57 re-run; CORPUS-TRIPLE-ALIGNED (array size == expected_offenders() branch count); mechanical before/after signature-set diff (48 ids → 26 distinct)"

### 6. Non-vacuity floor converted from a ratchet to an exact pin
expected: BYPASS_NONVACUITY_FLOOR is `== 26`, not `>= 48` — a silently emptied AND a silently grown corpus both red
result: pass
source: automated
coverage_id: D2
requirement: TEST-17
covering_tests: "FLOOR-PIN-OK (no -ge in the bypass floor block); HEALTHY-UNTOUCHED-OK (HEALTHY_CORPUS still exactly 16 ids)"

### 7. The [self] D-08 block deleted, keep-list intact, README figure moved in the same commit
expected: Zero remnants of the deleted block; line_containing/pom_failsafe_bounds/wf_step_bounds all still defined; README's pinned figure moved in the same commit so verify_own_assertion_count does not self-fail
result: pass
source: automated
coverage_id: D3
requirement: TEST-17
covering_tests: "BLOCK-DELETED-OK (zero SELF_SRC / TEXT_MATCH_ON_STRUCTURED_SUBJECT); KEEPLIST-INTACT; README-PIN-MOVED (observed 31 == parsed README figure); SAME-COMMIT-PAIR-OK"

### 8. Suite net smaller than the phase's own starting point
expected: failsafe-binding.test.sh is strictly smaller than its 2,282-line pre-phase size, with both sibling suites still green
result: pass
source: automated
coverage_id: D4
requirement: TEST-17
covering_tests: "NET-SHRINK-OK (2,134 < 2,282); ci-wiring.test.sh (41/41); doc-links.test.sh (6/6)"

### 9. CLAUDE.md calibration rule 3 rewritten as per-suite proportionality, carrying no number
expected: Rule 3 carries no ratio or line figure, names failsafe-binding.test.sh as the one plainly disproportionate suite, and both exceedance narratives are deleted; CLAUDE.md is net shorter
result: pass
source: automated
coverage_id: D1
requirement: TEST-18
covering_tests: "RULE3-REWRITTEN-OK (no 6,0xx/6,1xx/4,451 figure, no 'exceedance', suite named); doc-links.test.sh (6/6); CLAUDE-NET-SHRINK-OK (502 < 503)"

### 10. STATE.md, MILESTONES.md and PROJECT.md swept of the retired global ceiling
expected: No live document still asserts the global scripts/__tests__/ line ceiling as in force; historical narration preserved; GSD table parsing still works
result: pass
source: automated
coverage_id: D2
requirement: TEST-18
covering_tests: "STATE-CEILING-SWEPT / PLANNING-CEILING-SWEPT; gsd-tools query progress (exit 0, no table-parsing warning); doc-links.test.sh (6/6)"

### 11. TEST-19 closed — NR-87-01 reconciled with both line counts re-derived
expected: Both ImportHistoryTable counts re-derived with wc -l (test file strictly smaller); every stale "open at 70 lines" surface reconciled; REQUIREMENTS.md Status cell exactly `Complete`; zero frontend code changed
result: pass
source: automated
coverage_id: D3
requirement: TEST-19
covering_tests: "wc -l 53 < 54; NR8701-SWEPT (zero 'NR-87-01 (open' / '70 lines guarding'); REQ-ROW-EXACT (Status cell exactly Complete, checkbox checked); NO-FRONTEND-CHANGE-OK"

## Summary

total: 11
passed: 11
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
