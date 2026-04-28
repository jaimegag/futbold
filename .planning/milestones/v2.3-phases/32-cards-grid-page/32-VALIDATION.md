---
phase: 32
slug: cards-grid-page
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-04-27
---

# Phase 32 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.x + @testing-library/react 16.x + @testing-library/jest-dom 6.x |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npm test` |
| **Full suite command** | `cd frontend && npm test -- --reporter=verbose` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm test`
- **After every plan wave:** Run `cd frontend && npm test -- --reporter=verbose`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 32-01-T1 | 01 | 1 | GRID-03 | T-32-01 | controlledTab prop accepted; no raw string to DOM | unit (tsc) | `cd frontend && npx tsc --noEmit` | ✅ | ✅ green |
| 32-01-T2 | 01 | 1 | GRID-03 | T-32-02 | Selector row not mounted in controlled mode | integration | `cd frontend && npm test` | ✅ | ✅ green |
| 32-02-T1 | 02 | 2 | GRID-01, GRID-02, GRID-03 | T-32-05, T-32-06 | Inactive players excluded; jersey sort; loading/empty states | integration | `cd frontend && npm test` | ✅ | ✅ green |
| 32-02-T2 | 02 | 2 | GRID-01, D-04 | T-32-05 | /cards route inside ProtectedRoute; Cards nav between Stats and Import | integration | `cd frontend && npm test` | ✅ | ✅ green |
| 32-02-T3 | 02 | 2 | GRID-01, GRID-02, GRID-03 | T-32-07, T-32-08 | Full UAT — responsive layout, sticky filter, regression | manual | Human UAT (7 groups) | N/A | ✅ approved |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Tests added retroactively during Nyquist audit 2026-04-27.

- `frontend/src/features/cards/CardsPage.test.tsx` — GRID-01/GRID-03 behaviors (4 tests)
- `frontend/src/components/layout/AppNav.test.tsx` — D-04 nav order (1 test)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 1/2/3-column responsive grid layout | GRID-02 | CSS breakpoints not observable in jsdom — computed layout requires real browser | Resize to <768px (1-col), 768–1023px (2-col), ≥1024px (3-col) in Chrome DevTools |
| Sticky filter bar stays pinned on scroll | UI-SPEC | Scroll position not simulatable in jsdom | Scroll the /cards page on desktop and mobile; verify filter bar stays below AppNav |
| PlayerDetailPage regression (selector row visible, max-w-[357px] cap) | GRID-03 | Requires live app with real data; PlayerTradingCard makes 3 internal queries | Visit /players/:id, confirm Select row visible and card centered with ~357px cap |

---

## Validation Audit 2026-04-27

| Metric | Count |
|--------|-------|
| Gaps found | 5 |
| Resolved (automated) | 5 |
| Escalated to manual-only | 0 |

---

## Validation Sign-Off

- [x] All tasks have automated verify or manual UAT
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-04-27
