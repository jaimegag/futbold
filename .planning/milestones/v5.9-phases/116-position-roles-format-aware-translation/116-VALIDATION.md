---
phase: "116"
slug: "position-roles-format-aware-translation"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-06"
---

# Phase 116 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from the four PLAN/SUMMARY
> pairs, 116-VERIFICATION.md and 116-UAT.md. Every requirement already had an automated test, so no
> gap tests were generated and no auditor was spawned.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (backend, Surefire `*Test` / Failsafe `*IT`); vitest (frontend) |
| **Config file** | `backend/pom.xml`; `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && mvn -B test -Dtest='PositionLabelTranslatorTest,CsvImportServiceTest,PositionTest'` and `cd frontend && npx vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` |
| **Full suite command** | `cd backend && mvn -B verify` and `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | quick ~15 s; full ~90 s |

---

## Sampling Rate

- **After every task commit:** Run the quick commands
- **After every plan wave:** Run the full suite
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 90 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 116-01-01 | 01 | 1 | POS-10, POS-11 | D-116-04 | Prod pre-check is read-only, run by the operator before V16 exists | manual (gate) | — (UAT 6) | n/a | ✅ green (UAT pass) |
| 116-01-02 | 01 | 1 | POS-10, POS-11 | — | N/A | integration | `cd backend && mvn -B verify -Dtest=NONE -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=V16PositionRewriteMigrationIT` | ✅ | ✅ green |
| 116-01-03 | 01 | 1 | POS-10 | — | N/A | integration + script | `cd backend && mvn -B verify`; `bash scripts/__tests__/seed-demo.test.sh` | ✅ | ✅ green |
| 116-02-01 | 02 | 1 | IMPT-15, IMPT-16 | — | N/A | unit | `cd backend && mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 116-02-02 | 02 | 1 | IMPT-15, IMPT-16 | — | N/A | unit | `cd backend && mvn -B test -Dtest='PositionLabelTranslatorTest,CsvImportServiceTest'` | ✅ | ✅ green |
| 116-02-03 | 02 | 1 | IMPT-15, IMPT-16 | D-116-05 | Collision is a 400 with no partial save (no silent sum/drop) | unit | `cd backend && mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 116-03-01 | 03 | 1 | POS-09 | — | N/A | unit (both drift guards) | `cd backend && mvn -B test -Dtest=PositionTest`; `cd frontend && npx vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 116-03-02 | 03 | 1 | POS-09 | — | N/A | unit | `cd frontend && npx vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 116-04-01 | 04 | 2 | POS-09, IMPT-15, IMPT-16 | D-99-10 | Backend bound to futbold_demo only; dev DB never migrated | manual | — (UAT 6) | n/a | ✅ green (UAT pass) |
| 116-04-02 | 04 | 2 | POS-09 | — | N/A | manual (real browser) | — (UAT 1-3) | n/a | ✅ green (UAT pass) |
| 116-04-03 | 04 | 2 | IMPT-15, IMPT-16 | D-116-05 | Collision rollback leaves matches/import_log unchanged | manual (real app + DB) | — (UAT 4-5) | n/a | ✅ green (UAT pass) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run 2026-10-06 during this audit: PositionLabelTranslatorTest 43/43, CsvImportServiceTest 22/22,
PositionTest 3/3, vitest 2 files 23/23, V16PositionRewriteMigrationIT 1/1. The first IT attempt
failed on infrastructure (Docker returned 500 creating the Ryuk reaper container), not on an
assertion; it passed on retry with `TESTCONTAINERS_RYUK_DISABLED=true`, as CI runs it.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| LW/RW forward colour and LW, ST, RW order on roster, card stack, player Stats tab and picker | POS-09 | jsdom cannot observe colour | 116-UAT.md test 1 (passed 2026-10-06) |
| Pitch arc placement; E3 overlap reading | POS-09 | Layout/geometry is visual; E3 is a design decision | 116-UAT.md tests 2-3 (passed; operator chose reading (a)) |
| Collision message wrapping and transactional rollback | IMPT-15, IMPT-16 | jsdom has no layout; unit tests mock repositories | 116-UAT.md test 4 (passed; counts 7/2 before and after) |
| Real-app import read-back (7v7 vs 9v9 chips) | IMPT-15, IMPT-16 | End-to-end over a real DB | 116-UAT.md test 5 (passed) |
| V16 PK-collision abort | POS-10, POS-11 | No test seeds a collision | Accepted by the operator on Postgres PK + Flyway transactional-migration semantics (116-UAT.md test 6) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (manual-only tasks are operator gates or real-browser checks, all passed in UAT)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 90s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-06

## Validation Audit 2026-10-06
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
