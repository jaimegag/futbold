---
phase: "138"
slug: "import-dialog-phone-fit"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-17"
---

# Phase 138 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed retroactively (State B) from 138-01/138-02 PLAN and SUMMARY on 2026-11-17.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1 (frontend, jsdom); JUnit 5 + Testcontainers via Maven Failsafe (backend IT) |
| **Config file** | `frontend/vitest.config.ts`; `backend/pom.xml` (Failsafe binding) |
| **Quick run command** | `cd frontend && npx vitest run src/features/import/ImportDialog.test.tsx src/features/import/ImportPreviewTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build`; `cd backend && mvn -B verify` (Docker required) |
| **Estimated runtime** | ~3 s quick; full frontend ~60 s; backend verify several minutes |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~3 seconds (quick)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 138-01-01 | 01 | 1 | IMPT-22, IMPT-23 | T-138-01 | A pick made on a phone card changes the same `resolvedOverrides` entry the table reads, and the exact payload reaches `ConfirmRequest` | unit | `npx vitest run src/features/import/ImportDialog.test.tsx` ("sets a player, Guest and Skip from the phone cards…"; dialog height cap and step-root `min-w-0` classes) | ✅ | ✅ green |
| 138-01-01 | 01 | 1 | IMPT-22 | — | N/A | unit | `npx vitest run src/features/import/ImportPreviewTable.test.tsx` ("keeps the max-h-72 height cap…every row stays reachable below md as a card") | ✅ | ✅ green |
| 138-01-02 | 01 | 1 | IMPT-22 | — | N/A | unit | `npx vitest run src/features/import/ImportPreviewTable.test.tsx` (A, B: inner-span ellipsis on a non-BUTTON element; C: card shape) | ✅ | ✅ green |
| 138-01-02 | 01 | 1 | — (rule 2(b)) | T-138-02 | A MATCHED row set to Skip still lists its matched player; the handler is unchanged | unit | `npx vitest run src/features/import/ImportPreviewTable.test.tsx` (D, red-checked) | ✅ | ✅ green |
| 138-02-02 | 02 | 2 | IMPT-23 (rule 2(b)) | — | N/A | unit | `npx vitest run src/features/import/ImportDialog.test.tsx` ("upload-step trigger fit": Tournament and Match triggers capped, inner truncate span; red-checked) | ✅ | ✅ green |
| 138-02-02 | 02 | 2 | IMPT-22 (rule 2(b)) | — | N/A | unit | `npx vitest run src/features/import/ImportPreviewTable.test.tsx` (E: desktop CSV name wraps; red-checked) | ✅ | ✅ green |
| 138-02-02 | 02 | 2 | — (rule 2(b)) | — | N/A | integration | `cd backend && mvn -B verify -Dit.test=CsvImportReimportParseIT` (attach parse of a re-import with MANUAL stats returns names, not a 500) | ✅ | ✅ green ¹ |
| review WR-01 / IN-01 | — | — | IMPT-23, IMPT-22 | — | N/A | unit | `npx vitest run src/features/import/ImportDialog.test.tsx src/features/import/ImportPreviewTable.test.tsx` ("side gutter"; "dropdown names") | ✅ | ✅ green |
| 138-02-01 | 02 | 2 | IMPT-22, IMPT-23 | T-138-03..07 | Browser check binds only to `futbold_demo` and tears it down | tracer (scratch) | DATASOURCE_OK / FILES_OK / TEARDOWN-OK plan verifies (scratch under `local/138`, removed) | n/a (scratch) | ✅ green (recorded) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Run on 2026-11-17: the quick run command gave **2 files, 31 tests passed**.

¹ `CsvImportReimportParseIT` passed in the phase verification run (`138-VERIFICATION.md`, commit
`53f4bd9a`), which came after the last backend change (`9b6f7fa6`). The first 2026-11-17 re-run could
not start: the local Docker daemon returned HTTP 500 on `/_ping` and `/version` (Testcontainers
"Could not find a valid Docker environment"), an infrastructure fault, not a test failure. Once the
daemon answered again it was re-run on 2026-11-18 at `3369c011`: Tests run 1, Failures 0, Errors 0,
BUILD SUCCESS.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No page or dialog horizontal overflow; dialog inside the viewport; footer reachable, in five states | IMPT-23 | jsdom has no layout engine, so it cannot measure overflow or viewport fit | `138-BROWSER-CHECK.md`: fifteen measured rows, 1280/390/360 × upload/list-open/preview/conflict/warning, Verdict: PASS (re-measured after review fix `9b6f7fa6`) |
| 14 cards at 390/360 with a full-width dropdown each, unclipped badge, wrapping long CSV name, real ellipsis on long player names, no option spill in the open list | IMPT-22 | Real truncation and wrapping need a browser (CLAUDE.md § UI Components) | Same record; UAT items persisted in `138-UAT.md` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (138-02 Task 2 is a blocking-human browser check, so it is listed as manual-only above)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags (`vitest run`)
- [x] Feedback latency < 5s (quick)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-17
