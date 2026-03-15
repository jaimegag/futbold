---
phase: 7
slug: cup-round-ux
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-15
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Testcontainers (Spring Boot 3) |
| **Config file** | No separate config — `@SpringBootTest` + `@Testcontainers(disabledWithoutDocker = true)` |
| **Quick run command** | `mvn test -pl backend -Dtest=MatchControllerIT -q` |
| **Full suite command** | `mvn test -pl backend -q` |
| **Estimated runtime** | ~30 seconds (skips gracefully without Docker) |

---

## Sampling Rate

- **After every task commit:** Run `mvn test -pl backend -Dtest=MatchControllerIT -q`
- **After every plan wave:** Run `mvn test -pl backend -q`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 7-01-01 | 01 | 0 | TOUR-05 | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_cupRoundStored -q` | ❌ Wave 0 | ⬜ pending |
| 7-01-02 | 01 | 0 | TOUR-05 | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_invalidRound_returns400 -q` | ❌ Wave 0 | ⬜ pending |
| 7-01-03 | 01 | 0 | TOUR-05 | integration | `mvn test -pl backend -Dtest=MatchControllerIT#updateMatch_cupRoundUpdated -q` | ❌ Wave 0 | ⬜ pending |
| 7-01-04 | 01 | 0 | TOUR-05 | integration | `mvn test -pl backend -Dtest=MatchControllerIT#createMatch_cupRoundNull_accepted -q` | ❌ Wave 0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/src/test/java/com/futbold/match/MatchControllerIT.java` — 4 new test methods + `createCupTournament()` helper for TOUR-05:
  - `createMatch_cupRoundStored` — POST with `round=QUARTER_FINAL` on CUP tournament stores and returns enum value
  - `createMatch_invalidRound_returns400` — POST with invalid `round` value returns 400
  - `updateMatch_cupRoundUpdated` — PUT updates `round` on existing CUP match
  - `createMatch_cupRoundNull_accepted` — POST with null `round` on CUP tournament is accepted (optional)

Note: The existing `createTournament()` helper creates a LEAGUE tournament. A `createCupTournament()` helper is needed that passes `"CUP"` as the format.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Round dropdown visible for CUP, hidden for LEAGUE | TOUR-05 | Frontend conditional rendering — no automated UI test | Open match create dialog: select CUP tournament → confirm round dropdown appears; switch to LEAGUE → confirm round field disappears |
| Round pre-fills correctly in edit mode | TOUR-05 | Form reset behavior — no automated UI test | Edit a CUP match with a saved round → confirm dropdown shows correct round pre-selected |
| Round value not sent for LEAGUE matches | TOUR-05 | onSubmit normalization | Create match with CUP tournament + round, then switch to LEAGUE → save; check API request round is null |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
