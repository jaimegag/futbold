---
phase: "115"
slug: "frontend-test-type-checking-ci-proof"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-04"
---

# Phase 115 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed retroactively by `/gsd-validate-phase 115` (State B) from the two PLANs and SUMMARYs.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | TypeScript `tsc -b` (project references) + vitest |
| **Config file** | `frontend/tsconfig.json` → `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.test.json` |
| **Quick run command** | `cd frontend && npx tsc -b` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc -b`
- **After every plan wave:** Run the full frontend gate
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 115-01-01 | 01 | 1 | TEST-24 | — | N/A | type-check | `tsc -p tsconfig.test.json --listFilesOnly` set-equals `git ls-files 'src/*.test.ts(x)'` (46 = 46) | ✅ | ✅ green |
| 115-01-02 | 01 | 1 | TEST-25 | — | N/A | type-check + unit | `npx tsc -b` (0 errors) + targeted `vitest run` on the 5 fixture files | ✅ | ✅ green |
| 115-01-03 | 01 | 1 | TEST-24, TEST-25 | — | N/A | red-check + gate | sentinel type error in `queryClient.test.ts` makes `tsc -b` exit non-zero (TS2322), reverted; then `npm run lint && npm run test && npm run build` | ✅ | ✅ green |
| 115-02-02 | 02 | 2 | TEST-26 | — | N/A | CI evidence | `gh run view 37254892608`: `Cloud Run CI/CD` / `workflow_dispatch` / test-frontend success / Type-check success | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Durable regression coverage for TEST-24/25 is `tsc -b` itself: it runs in `npm run build` and in CI's
`test-frontend` Type-check step in both workflows, so a test file that stops type-checking reds both
deploys. No separate guard asserting the tsconfig shape was added — CLAUDE.md calibration rule 5
("don't build a checker for the checker").

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Push + Cloud Run dispatch counts as operator action | TEST-26 | Judgment-tier provenance, not a code property | Confirmed by user in 115-UAT.md Test 1 (pass, 2026-10-04) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (115-02 Task 1 is a human-action checkpoint, verified by Task 2's automated check)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-04

## Validation Audit 2026-10-04
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
