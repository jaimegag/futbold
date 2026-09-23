---
phase: "102"
slug: "stats-podium"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-22"
---

# Phase 102 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after the
> fact from 102-01-PLAN.md / 102-01-SUMMARY.md (State B — no VALIDATION.md was seeded at plan time).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (jsdom) + @testing-library/react |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~1 second (quick); full suite a few minutes |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~1 second (quick)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 102-01-01 | 01 | 1 | STAT-18 | T-102-02 | Distinct-value ranking; zero-stat players never ranked; no placeholder rank; top-3 cap | unit + component | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |
| 102-01-02 | 01 | 1 | STAT-19 | T-102-02, T-102-03 | Exact `+N more` count, no tied player dropped; per-rank expand/collapse; reset on data change; truncation on inner span, never the button | component | `npm --prefix frontend run test -- src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Requirement → test cross-reference** (`frontend/src/features/stats/TopPerformersTable.test.tsx`, 25/25 green, re-run 2026-09-22):

- **STAT-18** — `:35` distinct-value merge (8,5,5,3), `:52` zero exclusion / empty input, `:62` two-rank no placeholder, `:70` top-3 cap, `:77` alphabetical + playerId tiebreak, `:91` input not mutated, `:105` plural titles, `:120` tied rows stacked, `:143`/`:156`/`:168`/`:179` all-zero and empty handling, `:185` mixed scenario, `:232` avatar colour per rank, `:258` 1st/2nd/3rd rendered with no 4th, `:282` spacer cells, `:304` identical rank styling (D-01), `:331` no unit word (D-05; strengthened by WR-01 fix `401ee71e`).
- **STAT-19** — `:354` 3 ties → no control / 4 ties → `+1 more`, `:373` exact hidden count with out-of-order input, `:391` expand/collapse order, `:418` expansion isolated per rank and per card, `:443` reset on data change, `:469` control is a focusable BUTTON without truncate, `:202` truncating element is an inner SPAN.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No horizontal overflow at 360px; long names ellipsize; `+N more` shows visible keyboard focus | STAT-19 (UC-06) | jsdom has no layout engine — overflow and ellipsis are unobservable in vitest | `http://localhost:5173/stats`, "Top Scorers"/"Top Assisters" cards, 360px device emulation, All Time + By Tournament tabs — **passed** in `102-UAT.md` test 1 (2026-09-22) |
| No podium/medal hierarchy across ranks | STAT-18 (D-01, judgment) | Visual-weight judgment; `:304` proves identical classNames but not perceived weight | `http://localhost:5173/stats`, both cards — **passed** in `102-UAT.md` test 2 (2026-09-22) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags (`vitest run`, one-shot)
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-22

## Validation Audit 2026-09-22

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
