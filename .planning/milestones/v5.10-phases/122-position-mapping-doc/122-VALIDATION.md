---
phase: "122"
slug: "position-mapping-doc"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-16"
---

# Phase 122 — Validation Strategy

> Reconstructed after execution (State B) by `/gsd-validate-phase 122`, dispatched from `/gsd-execute-phase 122`'s verify:post hooks. Docs-only phase: `docs/POSITION-MAPPING.md` (new) and one `README.md` line. No backend, frontend, scripts or workflow file touched.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash + awk inline checks from `122-01-PLAN.md` `<automated>` blocks; `scripts/__tests__/doc-links.test.sh` (committed, CI `test-scripts`) |
| **Config file** | none |
| **Quick run command** | the plan's six `<automated>` commands (Tasks 1–3) |
| **Full suite command** | `bash scripts/__tests__/doc-links.test.sh` in a clean throwaway worktree of HEAD |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run that task's `<automated>` commands
- **After every plan wave:** Run the doc-links gate in a clean worktree
- **Before `/gsd-verify-work`:** All green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 122-01-01 | 01 | 1 | DOC-27, DOC-28 | — | N/A — 7v7 table rows exact-set; README Features bullet links the doc; link resolves in a clean checkout | inline exact-set diff + doc-links suite | plan Task 1 `<automated>` (TRACER_ROWS_OK, DOCLINKS_OK) | ✅ | ✅ green |
| 122-01-02 | 01 | 1 | DOC-27 | — | N/A — both 9v9 formation tables exact-set, unreachable rules only in refused rows, 11v11 has no table rows | inline exact-set diff | plan Task 2 `<automated>` (TABLES_OK, DOCLINKS_OK) | ✅ | ✅ green |
| 122-01-03 | 01 | 1 | DOC-27, DOC-28 | — | N/A — refusal messages quoted verbatim from `CsvImportService.java`; prose content; no fixture names; scope limited to the two files | inline grep/diff + doc-links suite | plan Task 3 `<automated>` (MESSAGES_OK, CONTENT_OK, TABLES_OK, SCOPE_OK, DOCLINKS_OK) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Observed 2026-10-16: all six distinct plan commands re-run against HEAD `f553a465`, all exit 0. Doc-links: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.

Only `doc-links.test.sh` is a committed suite that CI runs. The inline table and message checks are deliberately not committed: D-122-05 forbids adding a test, guard or CI step for this doc (CLAUDE.md calibration rules). They stay re-runnable from the plan file.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Each of the 25 mapped rows equals `PositionLabelTranslator.translate(label, squadSize, formation)` (SC3) | DOC-27 | D-122-05: a one-time scratch check, never committed | Done during execution. The per-row results and raw output are in `122-01-SUMMARY.md`. Zero diffs. |
| A manager can read the doc and follow it from the README | DOC-27, DOC-28 | It's a judgement on readability | Open `README.md` → Features → "SubTime CSV import", then follow the link to `docs/POSITION-MAPPING.md` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-16
