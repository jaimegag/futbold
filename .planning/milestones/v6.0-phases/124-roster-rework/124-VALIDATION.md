---
phase: "124"
slug: "roster-rework"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-18"
---

# Phase 124 — Validation Strategy

> Per-phase validation contract, reconstructed from the PLAN and SUMMARY artifacts after execution
> (validate-phase state B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (backend), Vitest + Testing Library (frontend) |
| **Config file** | `backend/pom.xml` (Surefire + Failsafe), `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && mvn -B verify -Dit.test=PlayerControllerIT` / `cd frontend && npx vitest run --no-file-parallelism src/features/roster` |
| **Full suite command** | `cd backend && mvn -B verify` + `cd frontend && npm run lint && npm run test && npm run build` |
| **Estimated runtime** | ~240 seconds (backend verify dominates) |

---

## Sampling Rate

- **After every task commit:** the task's quick command
- **After every plan wave:** the full suite for the tree the wave touched
- **Before `/gsd-verify-work`:** Full suite must be green (it was: 124-01 full `mvn -B verify`, 9 ITs; final HEAD lint clean, 649 tests, build green; `PlayerControllerIT` 13/13 in the verifier's own run)
- **Max feedback latency:** 240 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 124-01-01 | 01 | 1 | ROST-22 | — | N/A | integration | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` (`getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes`) | ✅ | ✅ green |
| 124-01-02 | 01 | 1 | ROST-23 | T-124-01 | Activity fields stay off the token-reachable player-view API | integration | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` (`getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad`) + `-Dit.test=PlayerViewControllerIT` (`getStats_validToken_returns200WithAggregates`: no `lastAppeared`/`joinedSeason` key, added by validate-phase) | ✅ | ✅ green |
| 124-02-01 | 02 | 2 | ROST-22 | — | N/A | unit | `npx vitest run src/features/roster/RosterPage.test.tsx` (R1 tracer) | ✅ | ✅ green |
| 124-02-02 | 02 | 2 | ROST-22, ROST-23 | — | N/A | unit | `npx vitest run src/features/roster/PlayerTable.test.tsx` (S1–S4, J1, activity line) | ✅ | ✅ green |
| 124-03-01 | 03 | 3 | ROST-20, ROST-21 | T-124-06 | Deactivate/Delete stay behind native confirm() | unit | `npx vitest run src/features/roster/PlayerTable.test.tsx` (labeled pill actions, P3, C1/C2, H1) + `src/features/roster/RosterPage.test.tsx` (destructive actions stay confirm()-guarded, added by validate-phase) | ✅ | ✅ green |
| 124-03-02 | 03 | 3 | ROST-19 | — | N/A | unit | `npx vitest run src/features/roster src/features/stats src/types` (B1, B2) + `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 124-03-03 | 03 | 3 | ROST-24 | — | Deactivated name not hidden from assistive tech | unit | `npx vitest run src/features/roster/PlayerTable.test.tsx` (N1, N2, A5) | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Actions header centred over the pill rows at 1280 and 768 | ROST-21 | jsdom has no layout engine | 124-UAT.md test 1 (passed 2026-10-18) |
| Four pills fit one card row at 360px, no horizontal scroll | ROST-20 | Layout fact | 124-UAT.md test 2 (passed) |
| Rendered GK/DEF/MID/FWD group tints | ROST-19 | Tests assert class names, not rendered colour | 124-UAT.md test 3 (passed) |
| Real browser Tab order skips deactivated names | ROST-24 | jsdom cannot walk real focus order | 124-UAT.md test 4 (passed) |
| Real-data sanity check of Last appeared / Joined, plus the two flagged edges | ROST-22, ROST-23 | Operator judgment against dev data | 124-UAT.md test 7 (passed) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 240s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-18

## Validation Audit 2026-10-18

| Metric | Count |
|--------|-------|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |

Both gaps were test-tier prohibitions flagged unverified in 124-VERIFICATION.md. The confirm() guard test was red-checked by bypassing both guards: the two decline tests failed, and `RosterPage.tsx` was restored byte-identically. The player-view absence assertions mirror Phase 123's `positions` check, and `PlayerViewControllerIT` passed 36/0. Full frontend gate after the change: lint clean, 50 files / 652 tests, build green.
