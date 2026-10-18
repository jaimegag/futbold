---
phase: "123"
slug: "preferred-positions-removal"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-17"
---

# Phase 123 — Validation Strategy

> Per-phase validation contract, reconstructed from the PLAN and SUMMARY artifacts after execution
> (validate-phase state B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (backend), Vitest (frontend), bash suites (`scripts/__tests__/`) |
| **Config file** | `backend/pom.xml` (Surefire + Failsafe), `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && mvn -B test -Dtest=PlayerControllerIT` / `cd frontend && npx vitest run src/features/roster src/features/player-view` |
| **Full suite command** | `cd backend && mvn -B verify` + `cd frontend && npm run lint && npm run test && npm run build` + `bash scripts/__tests__/db-migration.integration.test.sh` |
| **Estimated runtime** | ~240 seconds (backend verify dominates) |

---

## Sampling Rate

- **After every task commit:** the task's quick command
- **After every plan wave:** the full suite for the tree the wave touched
- **Before `/gsd-verify-work`:** Full suite must be green (it was: Plan 01 full `mvn -B verify` 200 unit + 103 IT; Plan 02 lint, 629 tests, build; CI run 39093237727 green on all three test jobs)
- **Max feedback latency:** 240 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 123-01-01 | 01 | 1 | POS-12, POS-13, POS-14 | — | N/A | integration | `cd backend && mvn -B verify` (`PlayerControllerIT` `createPlayer_withNameAndJerseyOnly_returns201WithoutPositions`, `updatePlayer_ignoresStalePositionsField`, `v18_dropsPlayerPositionsTable`; `PlayerViewControllerIT` no-`positions` key) | ✅ | ✅ green |
| 123-01-02 | 01 | 1 | POS-14 | — | N/A | integration | `bash scripts/__tests__/db-migration.integration.test.sh` (11 application tables) and `bash scripts/__tests__/seed-demo.test.sh` | ✅ | ✅ green |
| 123-01-03 | 01 | 1 | POS-14 | — | N/A | integration | `cd backend && mvn -B verify` (all nine ITs boot on V18) and `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 123-02-01 | 02 | 1 | POS-12 | — | N/A | unit | `cd frontend && npx vitest run src/features/roster/PlayerForm.test.tsx` | ✅ | ✅ green |
| 123-02-02 | 02 | 1 | POS-13 | — | N/A | unit | `cd frontend && npx vitest run src/features/roster/PlayerTable.test.tsx` | ✅ | ✅ green |
| 123-02-03 | 02 | 1 | POS-13 | — | N/A | unit | `cd frontend && npx vitest run src/features/player-view/StatsTab.test.tsx` and `npm run lint && npm run test && npm run build` | ✅ | ✅ green |
| 123-03-01 | 03 | 2 | POS-14 | — | No CSV row or name leaves the operator's terminal; file gitignored | script | CSV verify (header, `rows=N`, `entries=M`, codes in vocabulary and pitch order, `git check-ignore`) → `CSV_OK ... rows=18 entries=65 bad=0` | ✅ | ✅ green |
| 123-03-02 | 03 | 2 | POS-14 | — | One-way deploy gated on operator approval | manual | — (decision checkpoint: approve) | — | ✅ approved |
| 123-03-03 | 03 | 2 | POS-14 | T-123-16 | Run selected by pushed sha, not local HEAD | script | Task 3 verify (`pushed_sha`, ancestor, no code diff, V18 at sha, run URL) | ✅ | ✅ green |
| 123-04-01 | 04 | 3 | POS-13, POS-14 | T-123-15, T-123-16 | Deploy gated on all three test jobs | script | Task 1 verify → `Cloud Run CI/CD\|workflow_dispatch\|success\|deploy=success,test-backend=success,test-frontend=success,test-scripts=success` + `DEPLOY_RUN_OK` | ✅ | ✅ green |
| 123-04-02 | 04 | 3 | POS-13, POS-14 | — | N/A | manual | — (see Manual-Only) | — | ✅ approved |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Prod preferred positions exported before V18 | POS-14 | Prod credentials stay in the operator's terminal | 123-03 Task 1 steps 1–8; result `COPY 18`, CSV_OK rows=18 entries=65 |
| Prod Cloud SQL is on V18 with the table gone | POS-14 | Prod database read needs the operator's credentials | 123-04 Task 2 step 1; result `v18=1 table_gone=true players=18` |
| Prod /roster (desktop and 360px), Add Player dialog and Stats tab show no preferred positions | POS-13 | Real browser against prod behind the manager login; jsdom cannot show layout | 123-04 Task 2 steps 2–5; operator approved 2026-10-17 |
| Local real-browser UAT of the same surfaces | POS-12, POS-13 | D-10: real browser | `/gsd-verify-work 123` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (checkpoint tasks are operator gates by design)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 240s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-17
