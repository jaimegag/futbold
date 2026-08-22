---
status: complete
phase: 78-import-guard-hardening
source: [78-01-SUMMARY.md, 78-02-SUMMARY.md, 78-03-SUMMARY.md]
started: 2026-08-06T00:00:00Z
updated: 2026-08-06T00:00:00Z
completed: 2026-08-06T00:00:00Z
---

## Current Test

number: 3
name: Auditor read-through of the flipped cases and sanction block
expected: |
  The four flipped golden-matrix cases in `scripts/__tests__/confirm-target.test.sh` carry the
  same case numbers and input variables as before, with new expected values and `HARDENED`
  labels citing OPS-13. The `[D-12]` sanction block (lines 77-92) names all four moves with
  case numbers, requirement id and decision ids, and sits *before* the flips it sanctions.
awaiting: none — all tests complete

## Tests

### 1. Degenerate-URL behavior reads correctly to an operator
expected: docs/DB-MIGRATION.md describes all four previously-degenerate shapes with the exact abort messages, plus a dated v4.2 note citing OPS-13
result: pass
coverage_id: 78-03/D1
requirement: OPS-13

### 2. Calling convention describes the sentinel without overclaiming
expected: The calling-convention section presents the runtime sentinel and the danger-site check as the state of the art (not AR-01's static-regex gap), and states the residual plainly — a caller who deliberately sets the sentinel, and an edit to the library itself — without softening it into a claim of complete closure
result: pass
evidence: docs/DB-MIGRATION.md:124-145 (calling convention) and :147-156 ("The residual, stated plainly — not softened")
coverage_id: 78-03/D2
requirement: OPS-14

### 3. Auditor read-through of the flipped cases and sanction block
expected: The four flipped golden-matrix cases carry the same case numbers and input variables as before with new expected values and HARDENED labels citing OPS-13; the D-12 sanction block names all four moves with case numbers, requirement and decision ids, placed before the flips; the runbook prose matches
result: pass
evidence: scripts/__tests__/confirm-target.test.sh:77-92 (D-12 sanction block); flips in commit f60d7bb
coverage_id: 78-03/D6
requirement: OPS-13

### 4. Subshell-wrapped guard call leaves the sentinel unset
expected: A subshell-wrapped confirm_target_db call, including Finding F-2's exact bypass shape, leaves the sentinel unset and each importer aborts before TRUNCATE — proven dynamically, not by inspection
result: pass
source: automated
coverage_id: 78-01/D1
requirement: OPS-14

### 5. Legitimate bare-statement call still proceeds
expected: A correct bare-statement call with a matching typed name leaves the sentinel set, so a legitimate import is not silently broken
result: pass
source: automated
coverage_id: 78-01/D2
requirement: OPS-14

### 6. Local-scoping the sentinel turns CI red
expected: Scoping the sentinel assignment with `local`, or assigning it inside either importer, turns the guard suite red (RESEARCH Pitfall 1)
result: pass
source: automated
coverage_id: 78-01/D3
requirement: OPS-14

### 7. Presence and ordering assertions have teeth
expected: Deleting the sentinel check from an importer, or moving it after TRUNCATE, turns the guard suite red — proven against synthetic bodies and throwaway copies of the real importers
result: pass
source: automated
coverage_id: 78-01/D4
requirement: OPS-14

### 8. Existing anti-re-inlining assertions still pass
expected: The negative anti-re-inlining regex assertions still run and pass alongside the new positive ones; the integration suite and its gate-file hash are unchanged
result: pass
source: automated
coverage_id: 78-01/D5
requirement: OPS-14

### 9. All four degenerate URL shapes handled
expected: Trailing-slash and no-path userinfo leaks, ?query-slash hijack, and raw-slash password each derive the correct database name or abort with a credential-free, actionable message
result: pass
source: automated
coverage_id: 78-02/D1
requirement: OPS-13

### 10. Both derivations share one decomposition
expected: sanitize_db_url and derive_target_db both delegate to _parse_db_url and cannot disagree about a boundary; the parser is defined exactly once and inlined nowhere else
result: pass
source: automated
coverage_id: 78-02/D2
requirement: OPS-13

### 11. No credential leaks on any abort path
expected: No credential appears in either derivation's combined output for a malformed URL, and no abort message echoes the raw input URL
result: pass
source: automated
coverage_id: 78-02/D3
requirement: OPS-13

### 12. Sanctioned expected-value changes are attributable
expected: The four expected-value changes landed as a reviewable before/after in a commit preceding the implementation, so the suite's red-to-green transition is attributable to the parser
result: pass
source: automated
coverage_id: 78-02/D4
requirement: OPS-13

### 13. Integration gate unaffected by the hardening
expected: db-migration.integration.test.sh is byte-identical to its pinned SHA-256 and green at 70/0, proving the fix did not leak past the guard's boundary
result: pass
source: automated
coverage_id: 78-02/D5
requirement: OPS-13
note: verified 70/0 during execution while Docker was up; Docker is down now, so later runs SKIP. Byte-identity re-confirmed. CI's test-scripts job is the authoritative run.

### 14. AR-01 enforcement route recorded with evidence
expected: The chosen route (runtime sentinel) and the evidence for rejecting BASHPID subshell detection and shfmt/AST parsing are recorded in docs/DB-MIGRATION.md, satisfying ROADMAP criterion 4
result: pass
source: automated
coverage_id: 78-03/D3
requirement: OPS-14

### 15. Test-coverage split stays accurate
expected: The Directly exercised / Covered indirectly / Manually verified only split still describes the suite, including the current assertion count and the two new proof classes
result: pass
source: automated
coverage_id: 78-03/D4
requirement: OPS-13
note: SUMMARY records 105; the count is now 107 after the code-review-fix cycle added two assertions. docs/DB-MIGRATION.md was corrected to 107 in commit 92d6e90 and re-verified.

### 16. Integration suite unmodified and no workflow edits
expected: db-migration.integration.test.sh is byte-identical to its pre-phase state and no .github/ file was modified anywhere in the phase
result: pass
source: automated
coverage_id: 78-03/D5
requirement: OPS-13

## Summary

total: 16
passed: 16
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none]

## Notes

- 13 of 16 entries were deterministically auto-covered by passing tests (`uat classify-coverage`
  returned `mode: coverage`); only the 3 `human_judgment` entries from 78-03 were presented.
- `uat classify-coverage` reported `missing_rationale` on those same 3 entries — the SUMMARY's
  coverage block sets `human_judgment: true` without the required `rationale` field. Cosmetic
  schema gap in the SUMMARY, not a coverage gap; all three were presented and passed.
- Entry 15 (78-03/D4) records 105 assertions; the suite is at 107 after the code-review-fix
  cycle. `docs/DB-MIGRATION.md` was corrected to 107 in `92d6e90` and re-verified. The SUMMARY
  itself was left as the historical record of what that plan shipped.
- Known open item, documented not fixed: an unencoded `@` in the database-name path segment
  (`postgresql://host:5432/db@name`) still produces a misleading "raw slash in password" abort.
  Fails closed. Recorded as a KNOWN LIMITATION in `docs/DB-MIGRATION.md`.
