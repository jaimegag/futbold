---
status: complete
phase: 24-ci-bracket-quick-fixes
source: [24-01-SUMMARY.md, 24-02-SUMMARY.md]
started: 2026-04-12T00:00:00Z
updated: 2026-04-12T06:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. CI Actions — No Deprecation Warnings
expected: Push to main (or check recent CI run). The test-backend, test-frontend, and deploy jobs all complete without any Node.js 20 deprecation warnings in the workflow logs. actions/checkout, actions/setup-java, and actions/setup-node now run on Node 24 natively.
result: pass

### 2. Bracket Refreshes After Match Create
expected: Open a cup tournament's bracket view. Add a new match and assign it to a cup round (e.g. Quarter Final). After saving, the bracket section updates in place — the new match appears in the correct round without a browser reload.
result: pass

### 3. Bracket Refreshes After Match Edit
expected: From the Matches view, edit an existing match and change its round assignment. After saving, navigate to that tournament's bracket — it reflects the change without a browser reload.
result: pass

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
