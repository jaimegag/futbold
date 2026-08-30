---
status: complete
phase: 86-deploy-path-consistency
source: [86-01-SUMMARY.md, 86-02-SUMMARY.md, 86-03-SUMMARY.md]
started: 2026-08-30T14:00:00Z
updated: 2026-08-30T14:32:59Z
---

## Current Test

[testing complete]

## Tests

### 1. OPS-18 guard rejects the five libpq connection-overriding params
expected: _parse_db_url rejects host/hostaddr/port/dbname/service case-insensitively, including percent-encoded keys, naming only the canonical keyword in the abort message
result: pass
source: automated
coverage_id: 86-01/D1

### 2. OPS-18 importers validate before any connection
expected: Both prod importers validate the URL before opening any connection — a crafted URL is refused before the DESTRUCTIVE WARNING banner or any psql call
result: pass
source: automated
coverage_id: 86-01/D2

### 3. OPS-18 docs accurate
expected: docs/DB-MIGRATION.md describes the shipped guard, where it runs, and the deliberate D-02 divergence from seed-demo.sh
result: pass
source: automated
coverage_id: 86-01/D3

### 4. OPS-17 gate invoked unconditionally in section 5b
expected: deploy-cloudrun.sh calls the gate as a bare unchained statement immediately before the frontend docker build — no flag, toggle or conditional can skip it
result: pass
source: automated
coverage_id: 86-02/D1

### 5. OPS-17 fail-closed before the frontend image is built
expected: A VITE_API_URL matching no resolved backend origin aborts the deploy before the frontend image is built; the backend image IS built by then (the deliberately narrower D-12 claim)
result: pass
source: automated
coverage_id: 86-02/D2

### 6. OPS-17 docs, todo retirement, PATTERNS correction
expected: CLOUD-RUN-SETUP.md documents the gate on both paths with the transitive-consistency argument, its local prerequisites and the bootstrap note; the 2026-08-07 todo is retired; 86-PATTERNS.md citations corrected
result: pass
source: automated
coverage_id: 86-02/D3

### 7. RUN-06 min-instances parity asserted in grep/awk idiom
expected: ci-wiring.test.sh asserts backend=1 and frontend=0 agree across both deploy files, with zero yq references
result: pass
source: automated
coverage_id: 86-03/D1

### 8. RUN-06 failure mode proven by adversarial mutation
expected: Three applied-and-reverted mutations (workflow drift, script drift, duplicated flag) drive the check red, rather than a green run being asserted alone
result: pass
source: automated
coverage_id: 86-03/D2

### 9. RUN-06 README figure and in-sync doc claim
expected: scripts/__tests__/README.md's ci-wiring figure matches a real run; CLOUD-RUN-SETUP.md's in-sync claim is backed by the enforcing check
result: pass
source: automated
coverage_id: 86-03/D3

### 10. Phase-wide budget and suite health
expected: Line budget closes at exactly 6,019; all twelve suites green including a real Docker-backed db-migration.integration.test.sh; no live dispatch; CLAUDE.md unmodified
result: pass
source: automated
coverage_id: 86-03/D5

### 11. D-11 in-phase restatement of ROADMAP criteria and REQUIREMENTS descriptions
expected: ROADMAP criteria 2, 3 and 4 and the three REQUIREMENTS.md descriptions accurately state the delivered properties, with rejected alternatives and evidence recorded; criterion 1 untouched; no Status cell or checkbox altered
result: pass
reported: "pass"
source: human
coverage_id: 86-03/D4

## Summary

total: 11
passed: 11
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
