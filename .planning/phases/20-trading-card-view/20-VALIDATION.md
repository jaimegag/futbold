---
phase: 20
slug: trading-card-view
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-31
---

# Phase 20 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (backend); no frontend test framework configured |
| **Config file** | `backend/src/test/` (JUnit auto-discovered) |
| **Quick run command** | `cd /Users/jaime/workspace/futbold/backend && mvn test -Dtest=PlayerViewControllerIT -q` |
| **Full suite command** | `cd /Users/jaime/workspace/futbold/backend && mvn test` |
| **Estimated runtime** | ~30 seconds (skips gracefully without Docker) |

---

## Sampling Rate

- **After every task commit:** Run `cd /Users/jaime/workspace/futbold/backend && mvn test -Dtest=PlayerViewControllerIT -q`
- **After every plan wave:** Run `cd /Users/jaime/workspace/futbold/backend && mvn test`
- **Before `/gsd:verify-work`:** Full suite must be green + manual browser UAT
- **Max feedback latency:** ~30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 20-01-01 | 01 | 1 | CARD-06 | integration | `mvn test -Dtest=PlayerViewControllerIT -q` | ❌ W0 | ⬜ pending |
| 20-02-01 | 02 | 2 | CARD-04/05 | manual | — (TypeScript compile: `npx tsc --noEmit`) | N/A | ⬜ pending |
| 20-02-02 | 02 | 2 | CARD-04/05/06/07 | manual | — (TypeScript compile: `npx tsc --noEmit`) | N/A | ⬜ pending |
| 20-02-03 | 02 | 2 | CARD-04/05/06/07 | manual | — (browser UAT) | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Add `getManagerStats_withTournamentFilter_returnsFilteredStats` test to `PlayerViewControllerIT.java` — covers CARD-06
- [ ] Add `getManagerStats_withSeasonFilter_returnsFilteredStats` test to `PlayerViewControllerIT.java` — covers CARD-06
- [ ] Add `getManagerStats_withNoParams_returnsAllTimeStats` regression test to `PlayerViewControllerIT.java` — ensures existing all-time behavior preserved (backward compat)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Toggle button visible to manager, absent for token user | CARD-04 | Frontend visual — no frontend test framework configured | Load `/players/:id` as manager, verify CreditCard icon button present. Load same URL with `?token=uuid` as player, verify button absent |
| Card displays player photo/initials, name, jersey number, position badges, GLS/AST/GP | CARD-05 | Frontend visual — requires browser rendering | Toggle card view; verify portrait card appears with all fields populated |
| Card has dark gradient design, portrait ratio, visually distinct from table | CARD-07 | Visual design — not mechanically testable | Compare card view vs table view; card must show dark gradient (slate-900→slate-700), portrait aspect ratio (3/4), clearly different layout |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
