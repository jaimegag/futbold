---
phase: "88"
slug: "guard-portability-yq-v5-escape-hatch"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-01"
---

# Phase 88 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed retroactively from phase artifacts (State B — no VALIDATION.md was seeded at plan
time). `nyquist_compliant: false` is **deliberate and decision-backed**, not an unfilled gap — see
Manual-Only Verifications below.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Plain `bash` + the repo's own `scripts/__tests__/_helpers.sh` assertion harness (no runner framework) |
| **Config file** | none — `_helpers.sh` provides `assert_*`, `PASS_COUNT`/`FAIL_COUNT`, and `verify_own_assertion_count` |
| **Quick run command** | `bash scripts/__tests__/ci-wiring.test.sh` |
| **Full suite command** | `bash scripts/__tests__/failsafe-binding.test.sh` |
| **Estimated runtime** | ~106s full (failsafe-binding), ~1.4s quick (ci-wiring), ~5.3s doc-links — measured 2026-09-01 on this box |

The parser this phase changed is a hard preflight of the full suite: `require_parser()` is invoked
bare before any assertion runs, so every execution of `failsafe-binding.test.sh` — local or CI —
exercises the new capability probe against whatever `yq` is on `PATH`.

---

## Sampling Rate

- **After every task commit:** `bash scripts/__tests__/failsafe-binding.test.sh`
- **After every plan wave:** the same, plus `ci-wiring.test.sh` and `doc-links.test.sh`
- **Before `/gsd-verify-work`:** all three green
- **Max feedback latency:** ~106 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 88-01-01 | 01 | 1 | TEST-15 | T-88-01 / T-88-02 / T-88-03 | The probe accepts a capable mikefarah `yq` and rejects an incapable one, with no bypass | integration (preflight) | `bash scripts/__tests__/failsafe-binding.test.sh` | ✅ | ✅ green (33/33) |
| 88-01-02 | 01 | 1 | TEST-15 | T-88-06 / T-88-07 | Shim runs are real captured output, and no shim leaks into the repo or `PATH` | manual (recorded) | — see Manual-Only | ✅ `88-VERIFICATION.md` | ✅ green |
| 88-02-01 | 02 | 2 | TEST-15 | T-88-10 | No live doc still asserts a fixed parser major version | static (doc) | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green (6/6) |
| 88-02-02 | 02 | 2 | TEST-15 | T-88-11 | The README assertion figure stays single and equal to 33 | self-check | `bash scripts/__tests__/failsafe-binding.test.sh` (its own `self-count OK` line) | ✅ | ✅ green |
| 88-02-03 | 02 | 2 | TEST-15 | T-88-08 / T-88-09 / T-88-12 | Both workflows still gate `test-scripts` on this suite, unchanged and as a matched pair | integration | `bash scripts/__tests__/ci-wiring.test.sh` | ✅ | ✅ green (41/41) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Both CI workflows run `bash scripts/__tests__/failsafe-binding.test.sh` in their `test-scripts`
job (`ci-cloudrun.yml:93`, `ci-railway.yml:93`), and both gate `deploy` on that job — so every row
marked automated above runs on every deploy, not only locally.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No new test file, framework, or fixture was
needed: the phase changed a preflight function inside a suite that already runs in CI.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The suite runs all 33 assertions under a **v5.0.0** mikefarah banner | TEST-15 | **D-88-07 (locked)** — a durable in-suite test would be a checker for the checker in the one file this milestone is trying to shrink, and CLAUDE.md calibration rule 5 forbids it. **D-88-05** also records that no real `yq` v5 exists to install, so any durable test would assert against a fabricated shim forever. | Build a `mktemp` dir outside the repo holding an executable `yq` that prints a `github.com/mikefarah/yq … version v5.0.0` banner for `--version`/`-V` and `exec`s the real parser by absolute path otherwise. Prefix it onto `PATH` for one command. Expect `=== FAILSAFE-BINDING PASSED ===` and `Results: 33 passed, 0 failed`. Delete the dir. Captured run in `88-VERIFICATION.md`. |
| The suite fails closed with **no `yq` on PATH** | TEST-15 | Same decision. Requires mutating `PATH` for the whole process, which no in-suite assertion can do without re-invoking itself. | `env PATH=/usr/bin:/bin:/usr/sbin:/sbin bash scripts/__tests__/failsafe-binding.test.sh` — expect exit 1, the absence FATAL, and **zero** `Results:` lines. |
| The suite fails closed against a **wrong-flavour** `yq` (kislyuk-style banner) | TEST-15 | Same decision. | Same shim technique with a `yq 3.4.3`-style banner carrying no `github.com/mikefarah/yq` string — expect exit 1, the identity FATAL, zero `Results:` lines. |

All three were executed for real twice: by the 88-01 executor (captured in `88-VERIFICATION.md`)
and independently re-run by the phase verifier, which rebuilt its own shims rather than trusting
the document. Neither run left a file named `yq` in the repo or on `PATH`.

---

## Why `nyquist_compliant: false` is the correct terminal state here

This phase is **PARTIAL by design, not by omission.** The gap is one behaviour — "the widening
still works under a future major" — and closing it automatically requires committing a fabricated
v5 shim to a suite the active milestone (Phase 89, TEST-16–TEST-18) exists to shrink. Two locked
decisions (D-88-07, D-88-05) and one standing project rule (CLAUDE.md calibration rule 5) all
point the same way, so `/gsd-validate-phase` routed the gap to Manual-Only rather than spawning
`gsd-nyquist-auditor` to generate a test that would be reverted on review.

**Reversal condition, so this is not a permanent blind spot:** if the widening is ever silently
reverted — someone reintroduces a version-substring pin — the manual runs above are the detector,
and they are cheap. Re-run them at any milestone close that touches `require_parser()`, and in
Phase 89, which edits that function to land WR-01.

---

## Validation Sign-Off

- [x] All tasks have an automated verify or a decision-backed manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none required)
- [x] No watch-mode flags
- [x] Feedback latency ~106s
- [ ] `nyquist_compliant: true` — **intentionally not set**; see the section above

**Approval:** approved 2026-09-01 (PARTIAL — 4 of 5 task rows automated, 3 behaviours manual-only by locked decision)
