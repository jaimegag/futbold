---
phase: "119"
slug: "residuals-paydown"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-08"
---

# Phase 119 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from the three PLANs and SUMMARYs.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 (frontend); bash suites under `scripts/__tests__/` |
| **Config file** | `frontend/vite.config.ts` (vitest), none for the bash suites |
| **Quick run command** | `cd frontend && npm run test -- src/features/roster/GetLinkDialog.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build`; `bash scripts/__tests__/doc-links.test.sh` (in a clean worktree) |
| **Estimated runtime** | ~1 second (quick), ~2-3 minutes (full) |

---

## Sampling Rate

- **After every task commit:** the task's `<automated>` verify commands
- **After every plan wave:** the full frontend gate (D-16)
- **Before `/gsd-verify-work`:** full suite green
- **Max feedback latency:** ~180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 119-01-01 | 01 | 1 | ROST-18 | T-119-01, T-119-02 | No cross-player token leak; per-player guard | unit | `cd frontend && npm run test -- src/features/roster/GetLinkDialog.test.tsx -t ROST-18` | ✅ | ✅ green |
| 119-01-02 | 01 | 1 | ROST-17 | — | Avatar link stays aria-hidden, tabIndex -1 | unit (structure) + build | `cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build` | ✅ | ✅ green |
| 119-01-03 | 01 | 1 | ROST-17 | T-119-03 | No player names in artifacts | manual (browser) | — (measurement M) | n/a | ✅ green (manual) |
| 119-02-01 | 02 | 1 | DOC-26 | T-119-04, T-119-05 | Claim true of both workflows | doc-links | `bash scripts/__tests__/doc-links.test.sh` (clean worktree) | ✅ | ✅ green |
| 119-03-01 | 03 | 1 | OPS-20 | T-119-06 | Mutations target the throwaway only | manual (cloud) | — (operator gate 1) | n/a | ✅ green (manual) |
| 119-03-02 | 03 | 1 | OPS-20 | T-119-06 | Script run unmodified | manual (cloud) | — (bootstrap run) | n/a | ❌ red (bootstrap failed at WIF pool create) |
| 119-03-03 | 03 | 1 | OPS-20 | T-119-07, T-119-08, T-119-09 | Project deleted, default restored, no leaked ids | manual (cloud) + grep | Task 3 verify (DELETE_REQUESTED, MATCH, leak scan) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 44x44 unclipped, layout-neutral avatar hit area at 360, 390 and 1280px | ROST-17 | jsdom has no layout engine; a class assertion cannot prove a hit box (CLAUDE.md "UI Components", D-15) | Run 119-01-PLAN.md's "Browser measurement M" on `/roster`. Results are in 119-01-SUMMARY.md |
| README frontend clause is true of both CI workflows and both deploy paths | DOC-26 | Prose accuracy is a judgment; doc-links only proves the cited path resolves | Re-run the seven evidence commands in 119-02-PLAN.md Task 1 step 1 and compare with the clause |
| Fresh `bootstrap-gcp.sh` brings Cloud SQL up with backups enabled | OPS-20 | Requires creating a billed GCP project; not unit-testable | 119-03-PLAN.md Tasks 1-3. **Currently not met**: the 2026-10-09 UTC run failed at step 5 (see 119-03-SUMMARY.md) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (manual-only tasks are listed above)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter. Left false: 3 requirements are manual-only, and OPS-20 is red

**Approval:** approved 2026-10-08 (gaps marked manual-only by the operator)
