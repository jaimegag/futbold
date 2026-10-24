---
phase: "127"
slug: "roster-actual-positions-by-last-season"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-22"
---

# Phase 127 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

Reconstructed after execution (state B) from the two PLAN/SUMMARY pairs, 127-VERIFICATION.md and
127-UAT.md. The one requirement (ROST-25) is covered on both sides by committed, green application
tests that were red-checked against the unfixed code (RED runs and mutation red-checks are recorded
in 127-01-SUMMARY.md and 127-02-SUMMARY.md). No gaps, so no tests were generated.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (Failsafe `*IT.java`) backend; vitest frontend |
| **Config file** | `backend/pom.xml`; `frontend/vitest.config.ts` |
| **Quick run command** | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT`; `npm --prefix frontend run test -- src/features/roster/RosterPage.test.tsx` |
| **Full suite command** | `mvn -B -f backend/pom.xml verify`; `cd frontend && npm run lint && npm run build && npm run test -- --no-file-parallelism` |
| **Estimated runtime** | ~180 seconds (backend verify, Docker) + ~60 seconds (frontend gate) |

---

## Sampling Rate

- **After every task commit:** Run the quick command for the side the task touched
- **After every plan wave:** Run the full suite command for that side
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 180 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 127-01-01 | 01 | 1 | ROST-25 | T-127-03 | One aggregate query per request | integration | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` (`getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason`) | ✅ | ✅ green |
| 127-01-02 | 01 | 1 | ROST-25 | T-127-01 / T-127-02 | Player view never carries `lastSeasonPositionMinutes` | integration | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT` (null-season fallback, null-season-next-to-real, recorded-minutes-only, `doesNotContainKey` on the player-view map) | ✅ | ✅ green |
| 127-02-01 | 02 | 2 | ROST-25 | T-127-05 | No `/stats/position-breakdown` request from /roster | unit (jsdom) | `npm --prefix frontend run test -- src/features/roster/RosterPage.test.tsx` (R2: badges in both layouts, 10% floor, empty player, no breakdown request) | ✅ | ✅ green |
| 127-02-02 | 02 | 2 | ROST-25 | T-127-04 | Missing field renders empty cells (`?? []`) | type-check + unit | `npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run test -- --no-file-parallelism` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Badge look (group colours, no season label) and card/table agreement at 390px | ROST-25 | jsdom has no layout or computed colour | 127-UAT.md test 1 (passed 2026-10-22) |
| Tie-break order at the top-3 cut (`SUM(minutes) DESC, position`) | ROST-25 | No IT fixture has a tie; accepted as is rather than adding a fixture for an edge case | 127-UAT.md test 2 (accepted 2026-10-22) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-22
