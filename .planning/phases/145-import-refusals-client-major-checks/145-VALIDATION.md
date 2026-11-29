---
phase: "145"
slug: "import-refusals-client-major-checks"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-29"
---

# Phase 145 — Validation Strategy

> Per-phase validation contract, reconstructed after execution from 145-01/02 PLAN and SUMMARY
> (State B). Calibrated per CLAUDE.md rules 1, 2(a) and 5: no new guard was added by this audit.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Bash test suites under `scripts/__tests__/` (shared `_helpers.sh`), run by the `test-scripts` CI job |
| **Config file** | none (suites are plain bash; `ci-cloudrun.yml` / `ci-railway.yml` `test-scripts` job) |
| **Quick run command** | `bash scripts/__tests__/confirm-target.test.sh` (DB-free, covers the cloudsql refusals and ordering) |
| **Full suite command** | `docker info >/dev/null 2>&1 && bash scripts/__tests__/db-migration.integration.test.sh` plus the other `scripts/__tests__/*.test.sh` |
| **Estimated runtime** | ~40 seconds (integration suite) / <1 second (confirm-target) |

---

## Sampling Rate

- **After every task commit:** Run `bash scripts/__tests__/confirm-target.test.sh`
- **After every plan wave:** Run the integration suite (Docker) and `ci-wiring`, `failsafe-binding`, `identity-scrub`, clean-worktree `doc-links`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 145-01-01 | 01 | 1 | OPS-30, OPS-31 | T-145-01/02/03/07 | `db-import-local.sh` refuses a too-new, pre-V18 or header-less dump before any `psql`; target state unchanged | integration | `bash scripts/__tests__/db-migration.integration.test.sh`; `bash scripts/__tests__/db-import-local.test.sh` | ✅ | ✅ green |
| 145-01-02 | 01 | 1 | OPS-30, OPS-31 | T-145-01/02/07 | `db-import-railway.sh` refuses before `derive_target_db` and the DESTRUCTIVE WARNING | integration + unit | `bash scripts/__tests__/db-migration.integration.test.sh`; `bash scripts/__tests__/confirm-target.test.sh` | ✅ | ✅ green |
| 145-01-03 | 01 | 1 | OPS-30, OPS-31 | T-145-01/02/03/04/05/07 | `db-import-cloudsql.sh` refuses before `cloud-sql-proxy`; zero-byte and pre-V18 cases; ordering assertion | unit (DB-free) | `bash scripts/__tests__/confirm-target.test.sh` (155/0) | ✅ | ✅ green |
| 145-02-01 | 02 | 2 | TEST-30 | T-145-09 | Integration preflight exits 1 naming binary, found and expected major, before the Docker check | integration | `bash scripts/__tests__/db-migration.integration.test.sh` (72/0); red path PATH-shim proven (SHIM-PREFLIGHT-RED-OK, 145-02-SUMMARY) | ✅ | ✅ green |
| 145-02-02 | 02 | 2 | TEST-29 | T-145-08 | `test-scripts` step fails on a non-16 `psql`/`pg_dump` | CI step | The step itself in both workflows; green on run 46276714197 (16.16); red path PATH-shim proven (CI-STEP-SHIM-OK, 145-02-SUMMARY); `bash scripts/__tests__/ci-wiring.test.sh` (41/0), `failsafe-binding.test.sh` (31/0) | ✅ | ✅ green |
| 145-02-03 | 02 | 2 | DOC-35 | T-145-11/12 | Runbook says imports refuse up front; doc-links green in a clean checkout, incl. gitignored-directory regression assertion | docs + unit | clean-worktree `bash scripts/__tests__/doc-links.test.sh` (7/0); section-scoped greps in 145-02-PLAN Task 3 | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

All suites above ran green on GitHub in Cloud Run CI/CD run 46276714197 (headSha `c8c50c32`, 2026-11-29).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The CI step's and the preflight's red path on a wrong-major client | TEST-29, TEST-30 | No durable suite re-proves the red path. Per CLAUDE.md rule 5 the CI step is itself the check and fails loudly; a suite asserting its red path would be a checker for the checker. The shared function's red path was PATH-shim proven at execution | Re-run the PATH-shim commands in 145-02-PLAN Task 1 and Task 2 `<automated>` blocks (fake `psql`/`pg_dump` printing 18.1); expect exit 1 naming binary, 18 and 16 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-29
