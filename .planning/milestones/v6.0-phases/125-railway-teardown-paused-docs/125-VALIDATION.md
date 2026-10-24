---
phase: "125"
slug: "railway-teardown-paused-docs"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-20"
---

# Phase 125 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

This phase is docs, a comment-only workflow header, and an operator-run teardown of a live account.
**It ships no script and no test, by locked decision** (125-CONTEXT.md D-01 and D-02, plus CLAUDE.md
calibration rule 5). So validation has two parts. The repo-structural properties are checked by
the existing script suites, which already run in CI's `test-scripts` job. The doc-content and
live-account properties were proven once, by each task's `<automated>` verify at execution time,
and the live-account half is recorded as manual-only. No new test was written, and none is
warranted: a test asserting doc wording would be a guard on prose, which rule 5 forbids.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash script suites in `scripts/__tests__/` (mikefarah `yq` for structural parsing) |
| **Config file** | none; wired into `test-scripts` in both `.github/workflows/ci-*.yml` |
| **Quick run command** | `bash scripts/__tests__/ci-wiring.test.sh` |
| **Full suite command** | `bash scripts/__tests__/failsafe-binding.test.sh && bash scripts/__tests__/ci-wiring.test.sh && bash scripts/__tests__/doc-links.test.sh` (doc-links run in a clean worktree, per CLAUDE.md close procedure step 4) |
| **Estimated runtime** | ~20 seconds |

---

## Sampling Rate

- **After every task commit:** the task's `<automated>` verify, then doc-links in a throwaway clean worktree (done, per 125-01-SUMMARY.md)
- **After every plan wave:** full suite above, plus the frontend gate whenever `frontend/README.md` changed (done: 652/652 tests)
- **Before `/gsd-verify-work`:** full suite green (done 2026-10-20 at HEAD)
- **Max feedback latency:** ~20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 125-01-01 | 01 | 1 | OPS-21, OPS-23 | T-125-01, T-125-03 | Workflow header is comment-only and leaves the failsafe corpus green; no real hostname | structural (existing suite) | `bash scripts/__tests__/failsafe-binding.test.sh` (31/0) and `bash scripts/__tests__/ci-wiring.test.sh` (41/0) | ✅ | ✅ green |
| 125-01-01 | 01 | 1 | OPS-21, OPS-22 | T-125-02 | Runbook headings exact and in order; no script or CLI; no `.planning/` or `#anchor` path | one-shot plan verify (`TRACER_DOCS_OK`) + doc-links | `bash scripts/__tests__/doc-links.test.sh` (6/0, clean worktree) | ✅ | ✅ green |
| 125-01-02 | 01 | 1 | OPS-23 | T-125-02 | README, RAILWAY-SETUP, CLAUDE.md, PROJECT.md describe Railway as paused | one-shot plan verify (`PAUSED_WORDING_OK`) + doc-links | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 125-01-03 | 01 | 1 | OPS-23 | T-125-03, T-125-04 | Other docs carry paused notes; identity-scrub green; diff scope is exactly the listed files | one-shot plan verify (`OTHER_DOCS_OK`) + identity-scrub + frontend gate | `bash scripts/__tests__/identity-scrub.test.sh`; `cd frontend && npm run lint && npm run build && npm run test -- --no-file-parallelism` | ✅ | ✅ green |
| 125-02-01 | 02 | 2 | OPS-22 | T-125-07 | Pre-flight: Cloud Run healthy, GCP secrets and `production` present, token present | one-shot live probe (`PREFLIGHT_OK`) | plan 125-02 Task 1 `<automated>` | n/a (read-only probe) | ✅ green |
| 125-02-02 | 02 | 2 | OPS-21, OPS-22 | T-125-05, T-125-08, T-125-09 | Token gone from both scopes | one-shot live probe (`TOKEN_GONE_OK`) + operator confirmation | plan 125-02 Task 2 `<automated>` | n/a | ✅ green |
| 125-02-03 | 02 | 2 | OPS-21 | T-125-06, T-125-07 | Post-teardown: Cloud Run 401/200, GCP secrets intact, no repo file changed | one-shot live probe (`TEARDOWN_HEALTH_OK`) | plan 125-02 Task 3 `<automated>` | n/a | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. No test file is added, per D-02.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Railway project deleted; DNS records removed with no Cloud Run record touched; GitHub App access removed | OPS-21, OPS-22 | A live third-party account that Claude does not control. D-01: no Railway CLI, no script | Done 2026-10-20: operator confirmed project gone, 2 domains / 4 records deleted, none `.googlehosted.com`, app access removed (125-02-SUMMARY.md) |
| Railway billing at $0 | OPS-21 (SC4) | Railway dashboard only. The cancelled plan lapses at period end | On or after 2026-10-28: confirm the billing page shows no plan. Tracked in `.planning/todos/pending/2026-10-28-confirm-railway-billing-shows-no-plan.md` |
| Runbook reads correctly top to bottom; restart path is followable | OPS-21 | Prose quality. A wording test would be a guard on prose (rule 5) | Read `docs/RAILWAY-TEARDOWN.md`; reviewed by 125-REVIEW.md, with all 12 findings fixed in 125-REVIEW-FIX.md |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none; no test file by D-02)
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-20
