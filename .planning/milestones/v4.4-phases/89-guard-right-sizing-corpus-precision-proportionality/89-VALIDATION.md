---
phase: "89"
slug: "guard-right-sizing-corpus-precision-proportionality"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-02"
---

# Phase 89 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed retroactively from phase artifacts (State B — no VALIDATION.md was seeded at plan
time). `nyquist_compliant: false` is **deliberate and decision-backed**, not an unfilled gap — the
two uncovered items are prose obligations whose only automated form is the checker-for-the-checker
this phase exists to avoid building. See Manual-Only Verifications and the closing section.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain `bash` + the repo's own `scripts/__tests__/_helpers.sh` assertion harness (no runner framework) |
| **Config file** | none — `_helpers.sh` provides `assert_*`, `PASS_COUNT`/`FAIL_COUNT`, and `verify_own_assertion_count` |
| **Quick run command** | `bash scripts/__tests__/ci-wiring.test.sh` |
| **Full suite command** | `bash scripts/__tests__/failsafe-binding.test.sh` |
| **Estimated runtime** | ~66s full (failsafe-binding), ~2s quick (ci-wiring), ~7s doc-links — measured 2026-09-02 on this box, post-reduction |

Runtime note: the full suite measured ~106s at Phase 88 close and ~66s here. The 48 → 26
`BYPASS_CORPUS` reduction (D-89-06) removed 22 fixture derivations, each of which forked `perl` and
`yq` over a copy of the pom or a workflow file — so the reduction cut feedback latency by roughly
a third as a side effect. Faster sampling, identical rule-signature coverage.

No frontend or backend test infrastructure was involved: the phase diff touches 0 paths under
`frontend/` and 0 under `backend/`, so CLAUDE.md's frontend test gate is correctly not triggered.

---

## Sampling Rate

- **After every task commit:** `bash scripts/__tests__/failsafe-binding.test.sh`
- **After every plan wave:** the same, plus `ci-wiring.test.sh` and `doc-links.test.sh`
- **Before `/gsd-verify-work`:** all three green
- **Max feedback latency:** ~66 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 89-01-01 | 01 | 1 | TEST-16 | T-89-01 / T-89-02 | Every `BYPASS_CORPUS` id produces EXACTLY its declared offender set — a hole in the targeted rule and a rule that starts over-firing both red; an undeclared id aborts (`FATAL … exit 2`) rather than skipping | integration (corpus driver) | `bash scripts/__tests__/failsafe-binding.test.sh` | ✅ | ✅ green (31/31) |
| 89-01-02 | 01 | 1 | TEST-16 | T-89-03 | The capability-probe FATAL branch prints both probe stderr captures and still reaches the recovery hint under `set -euo pipefail` | integration (preflight) | `bash scripts/__tests__/failsafe-binding.test.sh` (`require_parser()` runs bare before any assertion) | ✅ | ✅ green |
| 89-01-03 | 01 | 1 | TEST-16 | T-89-02 / T-89-04 | A deliberately mis-declared id reds the suite — the exact-set assertion is load-bearing, not vacuous | manual (recorded, D-89-05) | — see Manual-Only | ✅ `89-VERIFICATION.md` | ✅ green |
| 89-02-01 | 02 | 2 | TEST-17 | T-89-05 / T-89-06 | The corpus is one id per rule signature; its size is an **exact pin**, so a silently emptied *and* a silently grown corpus both red | integration + non-vacuity floor | `bash scripts/__tests__/failsafe-binding.test.sh` (`exact pin 26`) | ✅ | ✅ green (26 ids / 26 distinct declared sets) |
| 89-02-02 | 02 | 2 | TEST-17 | T-89-07 / T-89-08 | The `[self]` block is gone, the three fixture-deriving helpers survive, and the README figure moved in the same commit | self-check + keep-list | `bash scripts/__tests__/failsafe-binding.test.sh` (its own `self-count OK` line) | ✅ | ✅ green (`31 == README`) |
| 89-02-03 | 02 | 2 | TEST-17 | T-89-08 | Both workflows still gate `test-scripts` on this suite, unchanged and as a matched pair | integration | `bash scripts/__tests__/ci-wiring.test.sh` | ✅ | ✅ green (41/41) |
| 89-03-01 | 03 | 3 | TEST-18 | — | CLAUDE.md calibration rule 3 carries no number, names `failsafe-binding.test.sh` as the disproportionate suite, and both exceedance narratives are deleted | manual (prose, D-89-11/D-89-12) | — see Manual-Only | ✅ `CLAUDE.md` | ✅ green |
| 89-03-02 | 03 | 3 | TEST-18 | T-89-09 | No live doc still asserts the retired global ceiling as in force, and every repointed citation still resolves | static (doc) | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green (6/6, 73 paths) |
| 89-03-03 | 03 | 3 | TEST-19 | T-89-09 / T-89-10 | NR-87-01 reads CLOSED across all stale surfaces, and TEST-19's Status cell is exactly `Complete` (CLI-set, enum-valid) | static (doc) + enum gate | `bash scripts/__tests__/doc-links.test.sh`; `grep -cE '^\| TEST-19 \| Phase 89 \| Complete \|$' .planning/REQUIREMENTS.md` → 1 | ✅ | ✅ green |
| 89-03-03b | 03 | 3 | TEST-19 | — | The NR-87-01 margin itself still holds: `ImportHistoryTable.test.tsx` is smaller than the component it guards | manual (one-off re-derivation, D-89-16) | — see Manual-Only | ✅ | ✅ green (53 < 54) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Both CI workflows run all three suites in their `test-scripts` job and gate `deploy` on it
(`ci-cloudrun.yml`, `ci-railway.yml`), so every row marked automated above runs on every deploy,
not only locally. Sampling continuity holds: no 3 consecutive task rows lack an automated verify —
the two manual rows (89-01-03, 89-03-01) are separated by four automated rows, and 89-03-03b sits
directly after an automated row for the same requirement.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No new test file, framework, or fixture was
needed: the phase edited assertions inside a suite that already runs in CI, and deleted more of
that suite than it added.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A mis-declared corpus id actually reds the suite | TEST-16 | **D-89-05 (operator-locked 2026-09-01).** A durable in-suite version would have to ship a deliberately-wrong declaration and assert the suite fails — i.e. a test *of* the guard, in the file this milestone exists to shrink, and precisely the material CLAUDE.md calibration rule 3 names as the paydown direction. Run once, captured, not kept. | In a `mktemp` sandbox copy of the suite, edit `expected_offenders()` so `pom-drop-verify-goal` declares `POM-GOAL-IT` instead of the `POM-GOAL-VERIFY` its mutation actually fires. Run the copy: expect a red run naming the mismatched id. Revert the declaration and re-run for a green, so the red is discriminating rather than incidental. Delete the sandbox. Captured run in `89-VERIFICATION.md`. |
| CLAUDE.md's per-suite proportionality rule is honoured for a new or extended test file | TEST-18 | **D-89-11 and D-89-12 (locked).** The rule deliberately carries **no number**, so there is no threshold to assert against; and a ratio-computing script was explicitly proposed and rejected as a checker for the checker (CLAUDE.md calibration rule 5) in the phase whose direction is shrinking guards. The retired global ceiling failed *because* it was a mechanical number, not because it was prose — automating the replacement would reintroduce the defect. | At review time for any change under `scripts/__tests__/`: name what the file guards, `wc -l` both the suite and its named subject, and justify the extension against that subject's size. Do not compare against a repository-wide total. `failsafe-binding.test.sh` is already recorded as the one plainly disproportionate suite (2,136 lines guarding one `pom.xml` + two workflow files) with paydown direction = the corpus machinery, not the verdict functions. |
| The NR-87-01 margin still holds | TEST-19 | **D-89-16 (locked).** The margin is one line wide (53 vs 54), and 87-02-PLAN.md's own lesson is that a ratio must_have measured against a file the same change touches is self-invalidating unless re-measured. A durable assertion pinning "53 < 54" would red on any legitimate edit to either file and is the same checker-for-the-checker shape rejected for TEST-18. | `wc -l frontend/src/features/import/ImportHistoryTable.tsx frontend/src/features/import/ImportHistoryTable.test.tsx` — expect the test file strictly smaller. Re-derive at verification time; never trust a figure quoted in a document. Re-run at any milestone close that touches either file. |

All three were executed for real during this audit rather than read back from the artifacts:
the D-89-05 negative control is captured in `89-VERIFICATION.md` (commit `2414884`); the rule-3
shape gate re-ran green (`RULE3-REWRITTEN-OK`, no number, `failsafe-binding.test.sh` named,
0 exceedance narratives); and both line counts were re-derived live at **53 < 54**.

---

## Why `nyquist_compliant: false` is the correct terminal state here

Six of ten task rows are automated and run on every deploy. The four that are not split into one
recorded one-off (89-01-03, already executed and captured) and two prose obligations
(TEST-18, TEST-19's margin) whose only automated form is a script that computes a ratio over test
files and reds when it drifts.

That script is not a missing test — it is **the exact artifact this phase deleted**. Phase 89's
whole subject is that the retired global line ceiling was mis-specified as a mechanical number,
exempting on day one the file most needing discipline. Replacing it with a per-suite mechanical
number would reproduce the defect one level down; three locked decisions (D-89-11, D-89-12,
D-89-23) and two standing project rules (CLAUDE.md calibration rules 3 and 5) all point the same
way. `/gsd-validate-phase` therefore routed both gaps to Manual-Only rather than spawning
`gsd-nyquist-auditor` to generate work that would be reverted on review.

**Reversal condition, so this is not a permanent blind spot:** the failure mode these entries guard
against is a test file quietly outgrowing its subject. The detector is the human review obligation
in CLAUDE.md rule 3, and it is cheap — two `wc -l` calls and a sentence. Re-run the Manual-Only
instructions at any milestone close that adds to `scripts/__tests__/` or touches
`ImportHistoryTable`. This is the second consecutive phase to terminate PARTIAL for the same
structural reason (see `88-VALIDATION.md`); that is a property of guard-shrinking work, not an
accumulating debt.

---

## Validation Sign-Off

- [x] All tasks have an automated verify or a decision-backed manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none required)
- [x] No watch-mode flags
- [x] Feedback latency ~66s (down from ~106s at Phase 88 close)
- [ ] `nyquist_compliant: true` — **intentionally not set**; see the section above

**Approval:** approved 2026-09-02 (PARTIAL — 6 of 10 task rows automated, 3 behaviours manual-only by locked decision, operator-confirmed at the Step 4 gate)
