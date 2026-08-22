---
phase: 80
slug: ci-test-coverage-documentation
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: 2026-08-15
---

# Phase 80 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed from artifacts (State B) after execution. This phase is unusual: its
deliverable **is** the verification infrastructure, so requirement coverage is high by
construction. Every count below was **observed by running the suite**, never transcribed
from a SUMMARY — the same discipline the phase itself imposed.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | none — hand-rolled bash suites sharing `scripts/__tests__/_helpers.sh` |
| **Config file** | none (suites are self-contained; discovered at run time by `find -maxdepth 1 -name '*.test.sh'`) |
| **Quick run command** | `bash scripts/__tests__/ci-wiring.test.sh` |
| **Full suite command** | `for s in scripts/__tests__/*.test.sh; do bash "$s"; done` |
| **Estimated runtime** | ~60s DB-free (8 suites); `db-migration.integration.test.sh` adds ~2–4 min with Docker |

Both CI workflows (`ci-cloudrun.yml`, `ci-railway.yml`) invoke all 9 suites in their
`test-scripts` job, and `deploy` is gated on it in both.

---

## Sampling Rate

- **After every task commit:** `bash scripts/__tests__/ci-wiring.test.sh`
- **After every plan wave:** all 8 DB-free suites
- **Before `/gsd-verify-work`:** full 9-suite set green, Docker up
- **Max feedback latency:** ~60s DB-free; ~4 min including the container suite

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 80-01-01 | 01 | 1 | TEST-05 | T-80-01 | every on-disk suite invoked by both workflows; deleting a step fails | integration | `bash scripts/__tests__/ci-wiring.test.sh` | ✅ | ✅ green (48/0) |
| 80-01-01 | 01 | 1 | TEST-05 | T-80-03 | empty directory walk fails loudly, never passes vacuously | unit | `bash scripts/__tests__/ci-wiring.test.sh` (`SUITE_COUNT>=1`, `:122-139`) | ✅ | ✅ green |
| 80-01-02 | 01 | 1 | TEST-06 | T-80-02 | a suite cannot assert its own CI presence | integration | `bash scripts/__tests__/db-migration.integration.test.sh` (`[D-06]`, `:90-105`) | ✅ | ✅ green (57/0) |
| 80-01-02 | 01 | 1 | TEST-06 | T-80-04 | `_helpers.sh` stays non-executable and uninvoked | unit | `bash scripts/__tests__/ci-wiring.test.sh` (`[D-07(3)]`) | ✅ | ✅ green |
| 80-02-01 | 02 | 2 | TEST-06 | T-80-07 | retrofit does not alter any suite's failure output | integration | `bash scripts/__tests__/csv-cleanup.test.sh` + `db-import-local.test.sh` | ✅ | ✅ green (13/0, 4/0) |
| 80-02-02 | 02 | 2 | DOC-13 | T-80-09 | no suite is missing from the README | unit | `bash scripts/__tests__/ci-wiring.test.sh` (`[D-11]`) | ✅ | ✅ green |
| 80-02-02 | 02 | 2 | DOC-13 | T-80-08 | README prose/counts describe each suite accurately | integration | `bash scripts/__tests__/ci-wiring.test.sh` (`[D-14]`, added by this audit) | ✅ | ⚠️ partial — see V-80-R1 |
| 80-02-03 | 02 | 2 | DOC-13 | T-80-11 | scoped ROADMAP edits, no collateral loss | manual | phase-heading count check | — | ✅ green (4 headings) |
| 80-03-01 | 03 | 3 | TEST-05 | T-80-12/14 | gate aborts before any build on mismatch or unresolvable origin | integration | `bash scripts/__tests__/ci-verify-backend-origin.test.sh` | ✅ | ✅ green (29/0) |
| 80-03-03 | 03 | 3 | TEST-05 | T-80-18 | gate cannot drift from its calling step | unit | `bash scripts/__tests__/ci-wiring.test.sh` (`[D-13]`) | ✅ | ✅ green |
| 80-03-04 | 03 | 3 | TEST-05 | T-80-19 | live `gcloud --format` fields, beta component, sibling filter | manual | Cloud Run CI/CD run 31678208007 | — | ✅ green (UAT test 10) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Observed counts, this audit (all 9 suites, run fresh):** `ci-wiring` 48 · `ci-verify-backend-origin` 29 · `confirm-target` 124 · `csv-cleanup` 13 · `db-import-local` 4 · `db-migration.integration` 57 · `deploy-cloudrun-resolution` 39 · `identity-scrub` 45 · `seed-demo` 48. Docker daemon confirmed reachable (`docker info` exit 0, server 29.3.1) before the container suite, so its 57 is a real run and not a SKIP banner.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements — this phase *built* the infrastructure.

---

## Gap Found and Filled by This Audit

**DOC-13 was PARTIAL.** `[D-11]` enforced only per-filename `grep -qF` containment — a coverage
floor, as its own comment concedes. Nothing verified that the prose or the quoted assertion counts
were accurate.

**The gap had already materialized.** `README.md:24` stated `ci-wiring.test.sh` had **26**
assertions; the observed count was **39**. Plan 80-03 added the `[D-13]` block (26 → 39) and
appended the README's ninth subsection for the new suite, but never updated `ci-wiring`'s own
figure. All 8 other suites' counts were correct.

This was a **repeat of 80-02 Deviation 2** — same file, same field, same cause (a block added to
`ci-wiring.test.sh` raising its own count). That one was caught by a human re-reading. This one
shipped, because nothing automated samples it.

**Fix applied:** README corrected, and a new `[D-14]` block added to `ci-wiring.test.sh` that runs
each DB-free suite, parses its `Results: N passed` line, and asserts equality with the README's
quoted count. Non-vacuity guard included (mirrors `SUITE_COUNT>=1`). Teeth-proven with real
observed FAILs on two separate reverts, restored clean. Adding the block took `ci-wiring` 39 → 48.
Cost: ~16s per CI push. Docker-absent property (D-05) re-confirmed intact.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| **V-80-R1** — `ci-wiring.test.sh`'s own assertion count matches its README figure | DOC-13 | **Known residual, deliberately accepted 2026-08-15.** `[D-14]`'s self-check compares two pieces of *static* text (a pinned literal and the README figure); neither tracks the file's real runtime count. Adding an assertion moves the observed count while both stay put, and the check still passes — **empirically confirmed** this session by injecting one extra assertion: the suite reported `Results: 49 passed, 0 failed` while README and literal both read 48. Self-invocation is excluded to avoid infinite recursion; static call-site counting is unsound here because this file has `assert_*` calls inside loops. Closing it properly needs an env-sentinel self-run, declined for CI cost. **Note the irony: this is the one file where the drift has actually shipped twice.** | After any change to `ci-wiring.test.sh`'s assertion count: run `bash scripts/__tests__/ci-wiring.test.sh`, read the `Results:` line, and update **both** the literal at `ci-wiring.test.sh:~345` and `README.md:24` in the same commit. Revisit the sentinel fix if this drifts a third time. |
| `db-migration.integration.test.sh` README count | DOC-13 | Excluded from `[D-14]` by design — pinning it would require Docker inside a suite whose entire purpose (D-05) is running DB-free on every invocation | Run `bash scripts/__tests__/db-migration.integration.test.sh` with Docker up, compare `Results:` to `README.md:91`. Verify `docker info` exits 0 first — a wedged daemon and an absent one both print SKIPPED and exit 0 |
| Live `gcloud` field names, beta component, sibling-service filter | TEST-05 | No stub can prove the real GCP command surface | `gh run view <id> --log`, inspect the backend-origin gate step. Last proven: run 31678208007 |
| `scripts/ci-verify-backend-origin.sh` identity scanning | TEST-05 | Script is absent from `identity-scrub.test.sh`'s `SCRUB_TARGETS`; widening it is Phase 79 scope (accepted risk R-80-02 / T-80-22) | Manually inspect the script for identity literals; it takes every identity value from the environment by construction |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or documented manual-only entries
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none — infrastructure pre-existed)
- [x] No watch-mode flags (`vitest run` / bash one-shot only)
- [x] Feedback latency < 60s for the DB-free set
- [ ] `nyquist_compliant: true` — **not set.** One residual (V-80-R1) is manual-only by choice, so the phase is PARTIAL, not fully compliant. Recorded rather than rounded up.

**Approval:** approved 2026-08-15 (partial — V-80-R1 accepted as manual-only)
