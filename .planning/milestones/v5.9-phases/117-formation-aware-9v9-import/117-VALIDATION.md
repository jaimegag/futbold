---
phase: "117"
slug: "formation-aware-9v9-import"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-07"
---

# Phase 117 — Validation Strategy

> Per-phase validation contract, reconstructed after execution (State B) from the six PLAN/SUMMARY
> pairs, 117-VERIFICATION.md (16/16) and 117-UAT.md (2/2). Every behavioral requirement already had
> an automated test, so no gap tests were generated and no auditor was spawned.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (backend, Surefire `*Test` / Failsafe `*IT`); vitest (frontend) |
| **Config file** | `backend/pom.xml`; `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && mvn -B test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` and `cd frontend && npx vitest run src/features/import` |
| **Full suite command** | `cd backend && mvn -B verify` and `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | quick ~15 s; full ~120 s |

---

## Sampling Rate

- **After every task commit:** Run the quick commands
- **After every plan wave:** Run the full suite
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 117-01-01 | 01 | 1 | IMPT-18 | — | N/A | integration | `cd backend && mvn -B verify -Dtest=NONE -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=MatchControllerIT` | ✅ | ✅ green |
| 117-01-02 | 01 | 1 | IMPT-18 | — | N/A | integration (migration) | `cd backend && mvn -B verify -Dtest=NONE -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=V17MatchFormationMigrationIT` | ✅ | ✅ green |
| 117-02-01 | 02 | 2 | IMPT-18 | — | N/A | unit | `cd backend && mvn -B test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` | ✅ | ✅ green |
| 117-02-02 | 02 | 2 | IMPT-18 | D-117-12 | Unknown / non-9v9 formation is a 400 before any write; rejected confirm rolls back | unit | `cd backend && mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 117-02-03 | 02 | 2 | IMPT-18 | — | N/A | unit (translator + service matrix) | `cd backend && mvn -B test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` | ✅ | ✅ green |
| 117-03-01 | 03 | 1 | IMPT-18 | — | N/A | unit (component) | `cd frontend && npx vitest run src/features/import/ImportDialog.test.tsx` | ✅ | ✅ green |
| 117-03-02 | 03 | 1 | IMPT-18 | — | N/A | unit (component) + gate | `cd frontend && npm run lint && npm run test && npm run build` | ✅ | ✅ green |
| 117-04-01 | 04 | 3 | IMPT-18 | D-99-10 | Backend bound to futbold_demo only; dev DB never migrated | manual (env) | — (117-04 SUMMARY) | n/a | ✅ green |
| 117-04-02 | 04 | 3 | IMPT-18 | — | N/A | manual (real app + DB) | — (117-04 SUMMARY) | n/a | ✅ green |
| 117-04-03 | 04 | 3 | IMPT-18 | — | N/A | manual (360/390px browser) + gates | `cd backend && mvn -B verify` | ✅ | ✅ green |
| 117-05-01 | 05 | 4 | IMPT-18 | D-117-14 | CSV columns contradicting the chosen formation are a 400 before any write | unit | `cd backend && mvn -B test -Dtest=CsvImportServiceTest` | ✅ | ✅ green |
| 117-05-02 | 05 | 4 | IMPT-18 | D-117-14 | Both directions, every resolution path, zero-minute columns ignored | unit | `cd backend && mvn -B test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` | ✅ | ✅ green |
| 117-05-03 | 05 | 4 | IMPT-18 | D-117-02 | Formation hidden at the API while not 9v9; 9→7→9 restores (superseded by `f6eed060`) | integration | `cd backend && mvn -B verify -Dtest=NONE -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=TournamentControllerIT` | ✅ | ✅ green |
| 117-05-04 | 05 | 4 | IMPT-18 | — | N/A | full gate | `cd backend && mvn -B verify` | ✅ | ✅ green |
| 117-06-01 | 06 | 5 | IMPT-18 | D-117-14 | Live API probe gets the 400; nothing written | manual (live API + DB) | — (117-06 SUMMARY) | n/a | ✅ green |
| 117-06-02 | 06 | 5 | IMPT-18 | D-117-14 | 400 rendered verbatim in the dialog; stored data unchanged | manual (real browser) | — (UAT 2) | n/a | ✅ green (UAT pass) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run 2026-10-07 during this audit: CsvImportServiceTest 60/60, PositionLabelTranslatorTest 73/73,
vitest `src/features/import` 3 files 18/18. The full `mvn -B verify` (Surefire 199 / Failsafe 101, all
nine ITs) was run by the verifier at HEAD `f6eed060` (117-VERIFICATION.md truth 5). No code has
changed since then.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Options assessed and the operator picks before any build | IMPT-17 | A recorded decision, not code behavior | 117-CONTEXT.md D-117-01 |
| Picker usable at 360px / 390px in both modes | IMPT-18 | jsdom has no layout engine | Real Chrome at 360/390 (117-04 Task 3) |
| D-117-14 400 renders verbatim in the dialog's error paragraph | IMPT-18 | Real-app rendering; the wiring is unit-covered but the visible result is a browser check | 117-UAT.md test 2; 117-06 Task 2 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-07

## Validation Audit 2026-10-07
| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
