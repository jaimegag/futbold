# Phase 89 — Verification Evidence

**Note to later phase verification:** this document is operator-mandated evidence
(D-89-05, ROADMAP.md's Phase 89 operator-decision verification note, 2026-09-01).
**APPEND to this document rather than overwrite it** when later plans or verification
passes add their own evidence.

---

## D-89-05 negative control (Plan 01, Task 3)

**Purpose:** prove the per-id exact-set assertion `expected_offenders()` / the rewritten bypass
driver comparison (89-01, D-89-01/D-89-02/D-89-03) is load-bearing — that a corpus id engineered to
claim a rule other than the one its mutation actually trips fails the suite, and names itself in
the failure. This is a **one-off manual check**, per D-89-05 (locked by operator decision
2026-09-01): a durable version of this test would be a checker for the checker (CLAUDE.md
calibration rule 5), in a milestone whose direction is shrinking guards.

**Method:** a throwaway `mktemp` sandbox (never committed — same layout as Task 1's Step A:
`scripts/__tests__/` holding copies of `_helpers.sh`, `README.md` and `failsafe-binding.test.sh`,
with `backend`, `.github`, `.planning` and `scripts/ci-classify-backend-failure.sh` symlinked in
from the repo root). Built from the file state as it existed **after** Plan 01 Tasks 1 and 2 landed
(`expected_offenders()` present, WR-01 diagnostics patched).

**Id chosen:** `pom-drop-verify-goal`. Its `apply_bypass_mutation()` case removes only the `verify`
goal from the Failsafe execution's goals list, so `pom_binding_offenders()` fires exactly
`POM-GOAL-VERIFY` (goal missing) and not `POM-GOAL-IT` (goal still present, untouched by this
mutation) — both are real offender codes the same verdict function can emit, which is what makes
`POM-GOAL-IT` a legitimate mis-declaration rather than a nonsense string the driver would reject for
an unrelated reason.

**Mutation applied to the sandbox copy only:** in `expected_offenders()`, changed

```bash
pom-drop-verify-goal)           echo "POM-GOAL-VERIFY" ;;
```

to

```bash
pom-drop-verify-goal)           echo "POM-GOAL-IT" ;;
```

### Red run — real captured output

```
$ bash scripts/__tests__/failsafe-binding.test.sh
...
[corpus] 84-11 bypass/healthy spelling regression lock — TEST-08's edge set as an enumerated, executable corpus over the shipped verdict functions...
  PASS: [corpus] non-vacuity floor — BYPASS_CORPUS carries 48 id(s) (floor 48)
  FAIL: [corpus] every bypass spelling in BYPASS_CORPUS (48 ids) produces EXACTLY its expected_offenders() set from the shipped pom_binding_offenders()/workflow_gate_offenders() — not merely at-least-one, so a hole in the targeted rule and a rule that silently starts over-firing are both caught; a mismatched id (declared vs fired) would be named here: pom-drop-verify-goal (declared: POM-GOAL-IT; fired: POM-GOAL-VERIFY,)
        expected: 0
        actual:   1
  PASS: [corpus] no bypass mutation in BYPASS_CORPUS silently did nothing (fixture byte-identical to its source) — a moved anchor degrading to a no-op would otherwise be reported as a leaked id, sending a reader hunting for a hole in the verdict function when the real fault is the anchor; an inert id would be named here: none
  PASS: [corpus] non-vacuity floor — HEALTHY_CORPUS carries 16 id(s) (floor 16)
  PASS: [corpus] every healthy variant in HEALTHY_CORPUS (16 ids) produces ZERO offenders — a guard that reds on healthy input is its own outage; a reddened id would be named here: none
  PASS: [corpus] no healthy mutation in HEALTHY_CORPUS silently did nothing (fixture byte-identical to its source, healthy-baseline excepted by construction since its mutation IS a deliberate copy) — a healthy id whose anchor moved would otherwise degrade to the baseline and still count as a PASS; an inert id would be named here: none
...
Results: 32 passed, 1 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
```

Exit status: **1** (non-zero — the sandboxed suite's own `if [ "${FAIL_COUNT}" -gt 0 ]` tail branch
fired). The mismatch is named exactly: `pom-drop-verify-goal (declared: POM-GOAL-IT; fired:
POM-GOAL-VERIFY,)` — the assertion's failure message states both the declared and the fired set, so
a reader diagnoses the mis-declaration from the FAIL line alone. `self-count OK` still holds because
`PASS_COUNT + FAIL_COUNT` is unchanged at 33 (one PASS became one FAIL, not a missing assertion) —
this is expected and does not indicate the self-count check itself is blind to the mismatch.

### Discrimination — reverted, green re-run

The mis-declaration was reverted in the same sandbox (`echo "POM-GOAL-IT"` back to `echo
"POM-GOAL-VERIFY"`), and the suite was re-run with no other change:

```
$ bash scripts/__tests__/failsafe-binding.test.sh
...
Results: 33 passed, 0 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
=== FAILSAFE-BINDING PASSED ===
```

Exit status: **0**. The suite returns to green on the exact same sandbox with only the
mis-declaration reverted, which is what makes the red run attributable to the mis-declaration
itself rather than to some other property of the sandbox.

### Conclusion

The per-id exact-set assertion is load-bearing: an id whose declared expected-offender set does not
match what its mutation actually fires reds the suite, exit 1, and names itself with both the
declared and fired sets in the failure message. The sandbox was deleted after this check; the live
repository working tree carries no trace of the mutation, the sandbox, or any capture file (verified
via `git status --porcelain -- scripts/` and an untracked-`scratchpad/`-at-repo-root check, both
clean).
