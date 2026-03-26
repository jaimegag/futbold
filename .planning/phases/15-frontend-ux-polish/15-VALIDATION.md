---
phase: 15
slug: frontend-ux-polish
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-25
updated: 2026-03-26
---

# Phase 15 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + jsdom 29.0.1 |
| **Config file** | `frontend/vitest.config.ts` (jsdom env, @ alias, React plugin) |
| **Quick run command** | `cd frontend && npm test` |
| **Full suite command** | `cd frontend && npm test` |
| **Estimated runtime** | ~4 seconds |

---

## Sampling Rate

- **After every task commit:** Manual visual check in browser
- **After every plan wave:** Run `cd frontend && npm test`
- **Before `/gsd:verify-work`:** Full suite must be green + manual UX checks complete
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 15-01-01 | 01 | 1 | UX-02 | unit | `cd frontend && npm test src/lib/utils.test.ts` | ✅ | ✅ green |
| 15-01-02 | 01 | 1 | CUP-05 | unit | `cd frontend && npm test src/features/tournament/CupBracketSection.test.ts` | ✅ | ✅ green |
| 15-01-03 | 01 | 1 | UX-03 | manual-only | — | — | ⚪ manual |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky · ⚪ manual-only*

**Test results (2026-03-26):** 6/6 tests pass — `utils.test.ts` (1), `CupBracketSection.test.ts` (5)

---

## Wave 0 Requirements

- [x] `frontend/vitest.config.ts` — created in plan 15-00 Task 1 (commit 9419001)
- [x] `frontend/package.json` `"test": "vitest run"` script — added in plan 15-00 Task 1
- [x] `frontend/src/lib/utils.test.ts` — created in plan 15-00 Task 2 (commit c2262cb); turned GREEN in plan 15-01 Task 1
- [x] `frontend/src/features/tournament/CupBracketSection.test.ts` — created in plan 15-00 Task 2; 5 scenarios all GREEN

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Header logo/name click navigates to home page | UX-03 | `<Link to="/">` render + navigation requires jsdom + React Router provider; cost exceeds value for a 2-line change | Click logo in header, confirm URL changes to `/` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** complete — 2026-03-26

---

## Validation Audit 2026-03-26

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated to manual-only | 0 |
| Tests already green | 6 |
| Manual-only (by design) | 1 (UX-03) |

VALIDATION.md was a stale pre-execution draft. Updated to reflect post-execution state: Wave 0 complete, all tests GREEN, nyquist_compliant set to true.
