---
phase: "142"
slug: "tournament-top-performers"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-24"
---

# Phase 142 — Validation Strategy

> Reconstructed after execution from the PLAN and SUMMARY artifacts (State B). There were no gaps, so the auditor was not spawned.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Backend: JUnit 5 + Spring Boot Test + Testcontainers (Failsafe for `*IT.java`). Frontend: vitest + Testing Library (jsdom). |
| **Config file** | `backend/pom.xml`, `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && mvn -B test`; `cd frontend && npx vitest run src/features/tournament src/features/stats` |
| **Full suite command** | `cd backend && mvn -B verify`; `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~180 seconds backend verify (Docker), ~60 seconds frontend |

---

## Sampling Rate

- **After every task commit:** the plan's `<automated>` verify (the affected IT class or vitest file)
- **After every plan wave:** the full suite for the side touched
- **Before `/gsd-verify-work`:** both full suites green. Recorded green: 142-01 (`mvn verify`, 201 unit + 127 IT, 0 failures) and 142-02 (53 files, 718 tests, lint and build clean)
- **Max feedback latency:** ~180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 142-01-01 | 01 | 1 | VIEW-20 | — | An unknown or expired token gets 401, an unknown tournament 404, and the body carries only playerId, playerName, goals and assists | integration | `mvn -B verify -Dit.test=PlayerViewControllerIT` (`getTournamentTopPerformers_*`: validToken…FourFields, invalidToken_returns401, expiredToken…ExpiredCode, unknownTournament_returns404, noMatches_returns200AndEmptyList) | ✅ | ✅ green |
| 142-01-02 | 01 | 1 | TOUR-09 | — | N/A | integration | `mvn -B verify -Dit.test=PlayerViewControllerIT,AggregateStatsControllerIT` (`getTournamentTopPerformers_includesDeactivatedPlayer`, `singleTournament_includesDeactivatedPlayer`, red-checked with an `active = true` filter) | ✅ | ✅ green |
| 142-02-01 | 02 | 1 | TOUR-07 | — | N/A | unit (jsdom) | `npx vitest run src/features/tournament/TournamentDetailPage.test.tsx` ("TOUR-07/D-01: a manager sees Top Performers last…") plus the `TopPerformersTable.test.tsx` ranking rules (5 places, shared ranks, zeros excluded) | ✅ | ✅ green |
| 142-02-02 | 02 | 1 | VIEW-19 | — | A session wins over a stray `?token=`, and the token endpoint is never called for a manager | unit (jsdom) | `npx vitest run src/features/tournament/TournamentDetailPage.test.tsx` ("VIEW-19/D-02…", "WR-01: a manager with a stray ?token=…") | ✅ | ✅ green |
| 142-02-03 | 02 | 1 | TOUR-08 | — | A failed load renders nothing and logs `console.error` | unit (jsdom) | `npx vitest run src/features/tournament/TournamentDetailPage.test.tsx src/features/stats/TopPerformersTable.test.tsx` ("TOUR-08/VIEW-19 … empty copy", "D-05/UC-2: a failed token request…", the section-variant empty-copy pins) | ✅ | ✅ green |
| 142-03-01 | 03 | 2 | VIEW-20 | — | 404 and 401 through the running stack | e2e (curl) | Task 1 ENDPOINT_OK, recorded in `142-BROWSER-CHECK.md` § Setup | ✅ | ✅ green |
| 142-03-02 | 03 | 2 | TOUR-07, TOUR-08, TOUR-09, VIEW-19 | — | N/A | manual (browser) | see Manual-Only | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| The section is last, fits with no horizontal scroll, the cards stack at 390 and 360 and sit side by side at 1024, the long name truncates with an ellipsis on a SPAN, and the tie expands to "Show less" | TOUR-07, TOUR-08, TOUR-09, VIEW-19 | jsdom has no layout engine (CLAUDE.md "UI Components") | Plan 142-03 Task 2. The 13 M rows are recorded in `142-BROWSER-CHECK.md`, Verdict: PASS (commit `72783f64`) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-24
