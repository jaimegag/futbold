---
phase: "120"
slug: "import-guard-for-non-9v9-tournaments"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-15"
---

# Phase 120 — Validation Strategy

> Reconstructed after execution (State B) by `/gsd-validate-phase 120`, dispatched from `/gsd-verify-work 120`'s verify:post hooks. Backend-only phase; no frontend files touched.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Mockito + AssertJ (Surefire) |
| **Config file** | `backend/pom.xml` |
| **Quick run command** | `cd backend && mvn -B test -Dtest='CsvImportServiceTest,PositionLabelTranslatorTest'` |
| **Full suite command** | `cd backend && mvn -B test` |
| **Estimated runtime** | ~30 seconds (quick run, warm) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 120-01-01 | 01 | 1 | IMPT-19 | — | 9v9 LF/RF minutes into a 7v7 (or NULL-size) tournament are a 400 before any write, create and attach mode | unit | `mvn -B test -Dtest='CsvImportServiceTest#confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite+confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute'` | ✅ | ✅ green |
| 120-01-02 | 01 | 1 | IMPT-20 | — | N/A — a real 7v7 export (GK,LB,RB,LM,CM,RM,ST) and zero-minute LF/RF still import unchanged | unit | `mvn -B test -Dtest='CsvImportServiceTest#confirm_real7v7ExportColumns_importsWithThe7v7Translation+confirm_7v7_zeroMinuteLfAndRf_isNotRefused'` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Observed 2026-10-15 (after the WR-01 fix, `937bf6c3`): `CsvImportServiceTest` 62/62, `PositionLabelTranslatorTest` 73/73, 0 failures. The executor and verifier each red-checked the guard by removing its call from `confirm`; the four IMPT-19 cases went red (see `120-01-SUMMARY.md`, `120-VERIFICATION.md`).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Guard only refuses; never infers, switches or stores a format | IMPT-19 | Judgment-tier prohibition (an LLM verdict is non-authoritative) | `120-UAT.md` test 1 — passed 2026-10-15 |
| Nothing beyond scope (no 11v11 guard, no NULL-size test, no new IT) | IMPT-19 | Judgment-tier prohibition | `120-UAT.md` test 2 — passed 2026-10-15 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-15
