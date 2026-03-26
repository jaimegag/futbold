---
phase: 15
slug: frontend-ux-polish
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-25
---

# Phase 15 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (^4.0.18) — installed but not configured |
| **Config file** | None — Wave 0 creates `frontend/vitest.config.ts` and test script |
| **Quick run command** | `cd frontend && npx vitest run` |
| **Full suite command** | `cd frontend && npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Manual visual check in browser
- **After every plan wave:** Run `cd frontend && npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green + manual UX checks complete
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 15-01-01 | 01 | 1 | UX-02 | unit | `cd frontend && npx vitest run src/lib/utils.test.ts` | ❌ W0 | ⬜ pending |
| 15-01-02 | 01 | 1 | CUP-05 | unit | `cd frontend && npx vitest run src/features/tournament/CupBracketSection.test.ts` | ❌ W0 | ⬜ pending |
| 15-01-03 | 01 | 1 | UX-03 | manual-only | — | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `frontend/vitest.config.ts` — Vitest config (framework installed but unconfigured)
- [ ] `frontend/package.json` `"test": "vitest run"` script — no test script currently defined
- [ ] `frontend/src/lib/utils.test.ts` — stubs for UX-02 (`onFocusSelectAll`)
- [ ] `frontend/src/features/tournament/CupBracketSection.test.ts` — stubs for CUP-05 (winner/loser/draw logic)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Header logo/name click navigates to home page | UX-03 | `<Link to="/">` render + navigation requires jsdom + React Router provider; cost exceeds value for a 2-line change | Click logo in header, confirm URL changes to `/` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
