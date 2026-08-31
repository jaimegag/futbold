---
status: complete
phase: 85-ci-wiring-integrity
source: [85-01-SUMMARY.md, 85-02-SUMMARY.md, 85-03-SUMMARY.md, 85-04-SUMMARY.md, 85-05-SUMMARY.md, 85-06-SUMMARY.md]
started: 2026-08-29T21:18:07Z
updated: 2026-08-29T21:28:20Z
---

## Current Test

[testing complete]

## Tests

### 1. Shared self-count mechanism lands in _helpers.sh (D-01/D-02/D-03), no child process, no sentinel, no counter self-increment
expected: Shared self-count mechanism lands in _helpers.sh per D-01/D-02/D-03, with no child process/sentinel and no counter self-increment
result: pass
source: automated
coverage_id: 85-01/D1

### 2. identity-scrub.test.sh wired as the single tracer call site
expected: Unchanged 45 passed / 0 failed, prints self-count OK
result: pass
source: automated
coverage_id: 85-01/D2

### 3. Mechanism proven RED on off-by-one and missing README figure; line-wrapped figure still parses
expected: Mutations A/B/C go RED as predicted; tree clean after revert
result: pass
source: automated
coverage_id: 85-01/D3

### 4. [D-14] block deleted in full from ci-wiring.test.sh; [D-07], [D-11], [D-13] survive intact
expected: Header comment, DBFREE_SUITES computation, non-vacuity guard, ten-suite RUN loop, pinned literal 52 and KNOWN LIMITATION comment all gone; surviving blocks byte-intact
result: pass
source: automated
coverage_id: 85-02/D1

### 5. No compensating central check added (D-04)
expected: ci-wiring.test.sh calls verify_own_assertion_count exactly once, same as every other suite
result: pass
source: automated
coverage_id: 85-02/D2

### 6. README figure for ci-wiring.test.sh set from a real run (40), bare number preserved (D-05)
expected: Results: 40 passed, 0 failed; self-count OK: ci-wiring.test.sh — 40 == README
result: pass
source: automated
coverage_id: 85-02/D3

### 7. ci-wiring.test.sh shorter than its 453-line start; directory under the 6,019-line ceiling (D-09)
expected: 355 lines; directory total within ceiling; runs well under three seconds
result: pass
source: automated
coverage_id: 85-02/D4

### 8. Four uniform-tail suites wired, counts unchanged 29/124/39/48
expected: ci-verify-backend-origin, confirm-target, deploy-cloudrun-resolution, seed-demo all green with self-count OK
result: pass
source: automated
coverage_id: 85-03/D1

### 9. Two inlined-Results suites wired without converting them onto print_results, counts unchanged 13/4
expected: csv-cleanup and db-import-local green; line-wrapped README figure resolves correctly
result: pass
source: automated
coverage_id: 85-03/D2

### 10. Three diagnostic-echo fallthrough suites wired with the correct bracket form per file, counts unchanged 23/6/33
expected: ci-classify-backend-failure, doc-links, failsafe-binding green; drift gated by the existing if rather than falling through to the PASSED banner
result: pass
source: automated
coverage_id: 85-03/D3

### 11. Twelfth call site: db-migration.integration.test.sh wired immediately after print_results, no new guard
expected: Call site at line 540 after print_results (539), folded into the existing FAIL_COUNT exit branch
result: pass
source: automated
coverage_id: 85-04/D1

### 12. Fail-closed proven by observation on a real Docker-down run
expected: Exits 0, prints SKIPPED:, prints neither self-count OK nor SELF-COUNT DRIFT, with a negative control proving the absence is real
result: pass
source: automated
coverage_id: 85-04/D2

### 13. Docker-up leg exercised and recorded green
expected: Results: 57 passed, 0 failed; self-count OK: db-migration.integration.test.sh — 57 == README
result: pass
source: automated
coverage_id: 85-04/D3

### 14. Mutation 1 — an unwired probe suite reds [D-07(1)] and [D-11] by name, then reverts clean
expected: ci-wiring.test.sh exits 1 with the railway/cloudrun set-equality and README-coverage assertions FAILing by name; probe removed, tree clean
result: pass
source: automated
coverage_id: 85-05/D1

### 15. Mutation 2 — chmod -x on a wired suite reds [D-07(2)] by name, then reverts clean
expected: ci-wiring.test.sh exits 1 with the executability assertion FAILing and the offending filename echoed; exec bit restored, git diff --exit-code clean
result: pass
source: automated
coverage_id: 85-05/D2

### 16. ROADMAP criteria 3 and 4 rewritten in-phase (D-11) with provenance recorded
expected: Criterion 3 carries the 0.29s-vs-~16s note; criterion 4 no longer presumes the deleted [D-14] loop; criteria 1 and 2 untouched; doc-links green
result: pass
source: automated
coverage_id: 85-06/D1

### 17. Both folded todos moved to completed/ as clean git renames citing 85-05's recorded mutations
expected: Both present in completed/, absent from pending/, closure notes cite 85-05-SUMMARY.md; doc-links green
result: pass
source: automated
coverage_id: 85-06/D2

### 18. D-09 line-budget gates enforced with real commands; all 12 suites swept green
expected: ci-wiring.test.sh 355 < 453; directory total within ceiling; all 12 suites exit 0 with Results/self-count recorded; Docker leg stated not assumed
result: pass
source: automated
coverage_id: 85-06/D3

## Summary

total: 18
passed: 18
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none]
