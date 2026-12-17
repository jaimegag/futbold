---
phase: "148"
slug: "read-transactions-player-view-query-count"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-14"
---

# Phase 148 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Reconstructed after execution
> (State B) from the three PLAN/SUMMARY pairs and 148-VERIFICATION.md; no test files were added.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Mockito + AssertJ (Surefire `*Test`); Spring Boot Test + Testcontainers Postgres 16 (Failsafe `*IT`) |
| **Config file** | `backend/pom.xml` (Surefire `*Test`, Failsafe `*IT` with `failIfNoTests=true`) |
| **Quick run command** | `cd backend && ./mvnw -B test -Dtest='ImportLogServiceTest,PlayerViewServiceTest'` |
| **Full suite command** | `cd backend && ./mvnw -B verify` (Docker; adds the 11 ITs) |
| **Estimated runtime** | ~30 seconds quick, ~3–5 minutes verify |

No frontend files changed in this phase, so the frontend gate does not apply.

---

## Sampling Rate

- **After every task commit:** Run the quick run command, or the plan's scoped `-Dit.test=` verify
- **After every plan wave:** Run `cd backend && ./mvnw -B verify`
- **Before `/gsd-verify-work`:** `cd backend && ./mvnw -B verify` must be green (verifier: 217 surefire, 130 failsafe, 0 failures on `bdf133a7`)
- **Max feedback latency:** ~30 seconds (quick run)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 148-01-01 | 01 | 1 | PERF-01 | — | N/A | integration + unit | `cd backend && ./mvnw -B verify -Dit.test=PlayerViewControllerIT` (unchanged IT); `./mvnw -B test -Dtest=PlayerViewServiceTest` (per-match grouping, WR-02) | ✅ | ✅ green |
| 148-01-02 | 01 | 1 | PERF-01 | — | No statistics switch committed (D-12) | integration + static | `cd backend && ./mvnw -B verify`; `git grep -q -e generate_statistics -e hibernate.stat -- backend; test $? -eq 1` | ✅ | ✅ green |
| 148-02-01 | 02 | 2 | BE-01 | — | N/A | integration | `cd backend && ./mvnw -B verify -Dit.test=MatchControllerIT` (`getStats_completedMatchWithSquadAndEvents_returnsEventDerivedRows` + empty-squad case) | ✅ | ✅ green |
| 148-02-02 | 02 | 2 | BE-01 | — | One approved read-only prod SELECT | manual (checkpoint) | — see Manual-Only | n/a | ✅ done (0\|0 recorded) |
| 148-02-03 | 02 | 2 | BE-01 | — | N/A | manual (checkpoint) | — not triggered (prod count was 0) | n/a | ✅ n/a |
| 148-03-01 | 03 | 3 | BE-02 | — | N/A | unit + static | `cd backend && ./mvnw -B test -Dtest=ImportLogServiceTest`; D-08 controller grep for `@Transactional` = 0 | ✅ | ✅ green |
| 148-03-02 | 03 | 3 | BE-01 | — | N/A | integration | `cd backend && ./mvnw -B verify -Dit.test='MatchControllerIT,AggregateStatsControllerIT'` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Requirement roll-up: **BE-01** → MatchControllerIT (D-04 case) + AggregateStatsControllerIT (unchanged);
**BE-02** → ImportLogServiceTest; **PERF-01** → PlayerViewControllerIT (unchanged) + PlayerViewServiceTest.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Statement count behind a player's match history (before/after) | PERF-01 | D-12 rules out committing a statement-count assertion or a Hibernate statistics setting; the measurement is a recorded one-off (148-01-SUMMARY: player 4, M=7, 9 → 3) | Restart the dev backend with a one-shot statistics override, call `/api/players/{id}/view/matches` for a few-match and a many-match player, read the prepared-statement count; never commit the override |
| Prod count of COMPLETED matches without stat rows | BE-01 (D-02) | A production read is an operator action, run once with approval | 148-02-PLAN Task 2: one read-only SELECT under `default_transaction_read_only=on` |
| Real-data UI checks (player history, import list, historic match stats) | PERF-01, BE-02, BE-01 | Rendered against the real dev DB | 148-UAT.md tests 1–3, passed 2026-12-14 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (checkpoint tasks excepted, by design)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-14 (quick run re-executed: ImportLogServiceTest 2/2, PlayerViewServiceTest 1/1 green)
