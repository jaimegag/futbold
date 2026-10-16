---
phase: "121"
slug: "trading-card-badge-cap"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-16"
---

# Phase 121 — Validation Strategy

> Reconstructed after execution (State B) by `/gsd-validate-phase 121`, dispatched from `/gsd-verify-work 121`'s verify:post hooks. Frontend-only phase; no backend files touched.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + React Testing Library (jsdom) |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npm run test -- src/features/player-detail/cardBadges.test.ts src/features/player-detail/PlayerTradingCard.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~5 seconds (quick run) |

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
| 121-01-01 | 01 | 1 | CARD-25 | — | N/A — an 8-position card renders exactly the top 6 by minutes, in pitch order, no "+N" | unit (render) | `npm run test -- src/features/player-detail/PlayerTradingCard.test.tsx -t 'renders exactly 6 badges for an 8-position player'` | ✅ | ✅ green |
| 121-01-02 | 01 | 1 | CARD-25 | — | N/A — six badges on one row at 357x476, stats panel at the baseline's y | browser proof (scratch harness, deleted) | none committed — jsdom has no layout; see Manual-Only | — | ✅ (SUMMARY PROOF_OK + UAT) |
| 121-01-03 | 01 | 1 | CARD-25 | — | N/A — 6th-place tie to the earlier pitch position, ranking by raw minutes, pct over all minutes, unknown code sorts last | unit | `npm run test -- src/features/player-detail/cardBadges.test.ts` | ✅ | ✅ green |
| 121-01-03 | 01 | 1 | CARD-26 | — | N/A — 6 or fewer positions render unchanged; top-4 tier styling kept on the shown badges | unit + render | `npm run test -- src/features/player-detail/cardBadges.test.ts src/features/player-detail/PlayerTradingCard.test.tsx -t 'unchanged\|exactly as before\|top-4 tier'` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Observed 2026-10-16: the two files 37/37 green. Each regression test was red-checked by mutation during execution (m1–m5 in `121-01-SUMMARY.md`); the frontend gate (lint, 627 tests, build) was green at the end of execution.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Six badges stay on one row; GLS/AST/GP labels do not shift or clip (player detail) | CARD-25 | jsdom has no layout engine — no vitest test can observe a wrap (CLAUDE.md, UI Components) | `121-UAT.md` test 1 — passed 2026-10-15 |
| Same, in the `/cards` grid | CARD-25 | As above | `121-UAT.md` test 2 — passed 2026-10-15 |
| Headroom on a non-macOS font (WR-01, 5px measured on macOS) | CARD-25 | Platform font metrics; needs a real non-macOS browser | `121-UAT.md` test 3 — passed 2026-10-16 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-16
