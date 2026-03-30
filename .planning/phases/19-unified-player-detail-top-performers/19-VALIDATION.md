---
phase: 19
slug: unified-player-detail-top-performers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-29
---

# Phase 19 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | frontend/vite.config.ts |
| **Quick run command** | `cd frontend && npm run test -- --run` |
| **Full suite command** | `cd frontend && npm run test -- --run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm run test -- --run`
- **After every plan wave:** Run `cd frontend && npm run test -- --run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 19-01-01 | 01 | 1 | CARD-01 | manual | browser navigation | N/A | ⬜ pending |
| 19-01-02 | 01 | 1 | CARD-02 | manual | browser external view | N/A | ⬜ pending |
| 19-01-03 | 01 | 1 | CARD-03 | manual | browser get link | N/A | ⬜ pending |
| 19-02-01 | 02 | 2 | STAT-10 | manual | browser stats page | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements — this is a pure frontend refactor with no new test files required.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Manager sees /players/:id with full AppNav + Edit/Get Link buttons | CARD-01 | UI/auth state routing | Log in as manager, navigate to /players/:id, verify AppNav visible and buttons present |
| External user sees /players/:id?token=uuid standalone layout, no actions | CARD-02 | Auth-conditional rendering | Open URL with token only (no session), verify no AppNav, no action buttons |
| Get Link generates /players/:id?token=uuid URL | CARD-03 | URL format change | Click Get Link in roster table, copy URL, verify format |
| Old /p/:token route returns 404 | CARD-03 | Route removal | Navigate to /p/some-token, verify 404/not found |
| Top performers shows top scorer + top assister, responds to tab filter | STAT-10 | UI rendering + filter reactivity | Navigate to stats page, verify mini-table below main table; switch tabs and verify data updates |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
