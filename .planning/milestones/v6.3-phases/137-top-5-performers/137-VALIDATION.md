---
phase: "137"
slug: "top-5-performers"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-16"
---

# Phase 137 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed from artifacts (State B) by `/gsd-validate-phase 137` on 2026-11-16.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~1 s quick; ~60 s full suite |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 137-01-01 | 01 | 1 | STAT-22 | T-137-01 | Cap is exactly 1st–5th; no 6th rendered, sixth total absent, alphabetical tie order | unit | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` (cap test `:76`, STAT-18/STAT-22 render test `:265`) | ✅ | ✅ green |
| 137-01-02 | 01 | 1 | STAT-23 | T-137-02 | Assisters rank five places independently; a four-way tie at 4th shows "+1 more" with the STAT-20 name and expands in place | unit | same command (STAT-23 test `:557`); 27 `it(` blocks, 0 skip/only | ✅ | ✅ green |
| 137-02-01 | 02 | 2 | STAT-24 | T-137-03, T-137-04, T-137-05 | Synthetic data path on `futbold_demo` only (DATA_OK, LONG_NAME_OK, FILES_OK, SEED_UNCHANGED, DATASOURCE_OK) | setup gate | Plan 137-02 Task 1 `<automated>` blocks (one-shot; `futbold_demo` dropped after the check) | n/a (scratch, removed) | ✅ green (at execution) |
| 137-02-02 | 02 | 2 | STAT-24 | T-137-03, T-137-06 | Six recorded browser measurements pass; record holds no images or names; teardown complete | record verify | Plan 137-02 Task 2 `RECORD-OK` and `TEARDOWN-OK` commands (re-runnable against the committed `137-BROWSER-CHECK.md`) | ✅ | ✅ green (re-run 2026-11-16: six rows `ok`, `RECORD-OK`) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Re-run 2026-11-16: `npm run lint` clean; `vitest run --no-file-parallelism` 53 files / 676 tests passed.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Both five-place cards on `/stats` have no horizontal overflow, clipped or overlapping names, or broken "+N more", collapsed and expanded, at 1280, 390 and 360px; 4th/5th styled like 1st–3rd | STAT-24 | jsdom has no layout engine, so no vitest test can observe overflow or truncation (CLAUDE.md § UI Components) | 137-02 Task 2; the measurements are recorded in `137-BROWSER-CHECK.md`, and its `RECORD-OK` verify re-checks the record mechanically |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`, one-shot)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-16

---

## Validation Audit 2026-11-16

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
