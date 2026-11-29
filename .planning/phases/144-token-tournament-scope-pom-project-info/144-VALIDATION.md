---
phase: "144"
slug: "token-tournament-scope-pom-project-info"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-29"
---

# Phase 144 — Validation Strategy

> Per-phase validation contract, reconstructed by `/gsd-validate-phase 144` from the PLAN and SUMMARY
> artifacts after execution (State B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Spring Boot Test + Testcontainers (Failsafe ITs); Maven effective-POM read through mikefarah `yq` |
| **Config file** | `backend/pom.xml` (Failsafe binding) |
| **Quick run command** | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerViewControllerIT` |
| **Full suite command** | `mvn -B -f backend/pom.xml verify` |
| **Estimated runtime** | ~60 seconds quick, a few minutes full (Docker required) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** a few minutes (container startup dominates)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 144-01-01 | 01 | 1 | VIEW-21 | T-144-01 / T-144-02 | Token detail read answers 404, the same as an unknown id, for a tournament the player has no squad row in | integration (Testcontainers) | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerViewControllerIT` | ✅ | ✅ green |
| 144-01-02 | 01 | 1 | VIEW-21 | T-144-01 / T-144-02 / T-144-03 | All five token reads scoped, the check runs before the format 400s, manager reads unchanged | integration (Testcontainers) | `mvn -B -f backend/pom.xml verify -Dit.test=PlayerViewControllerIT` | ✅ | ✅ green |
| 144-02-01 | 02 | 1 | LIC-4 | T-144-04 / T-144-05 | Effective POM carries the project's own url, scm and one developer (id and name only), with no Spring values | build check | the plan's `EFFECTIVE_POM_OK` and `NO_SPRING_IN_PROJECT_INFO` commands, plus `bash scripts/__tests__/failsafe-binding.test.sh` | ✅ | ✅ green |
| 144-02-02 | 02 | 1 | LIC-4 | — | N/A (todo update and full verify) | doc-link + full suite | `bash scripts/__tests__/doc-links.test.sh` and `mvn -B -f backend/pom.xml verify` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Requirement → test cross-reference:

- **VIEW-21:** `PlayerViewControllerIT`:
  `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId` (D1),
  `getTournamentDetailAndMatches_ownTournament_returns200WithEveryMatchIncludingOnesThePlayerMissed` (D2),
  `tokenTournamentReads_tournamentWithNoMatches_return404OnAllFive` (D3) and
  `managerTournamentReads_playerHasNoSquadRow_stillReturn200` (D4). Red-checked in 144-01-SUMMARY.md
  ("Red and Green Runs").
- **LIC-4:** the effective-POM gate in 144-02-PLAN.md Task 1. It is a plan-time check, not a CI
  test, and no CI test is added for it. The POM's `<url>`, `<developers>` and `<scm>` change only when
  the repo owner edits them on purpose, so a CI guard would defend against the owner (CLAUDE.md
  "Calibration", rule 1). The Failsafe guard already pins the `<build>` side in CI.

Run at validation (2026-11-29), after the review fix `46a080d4` renamed an IT fixture: the quick
command printed `Tests run: 44, Failures: 0, Errors: 0, Skipped: 0` for `PlayerViewControllerIT`, and
the effective-POM command printed `EFFECTIVE_POM_OK`.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Concurrency edge, no-disclosure refusal, unwidened DTOs, POM publishes only id and name | VIEW-21, LIC-4 | Code-reading judgment calls from 144-VERIFICATION.md | 144-UAT.md tests 1–4. Done 2026-11-29: 4 of 4 pass |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency acceptable for a Testcontainers suite
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-29
