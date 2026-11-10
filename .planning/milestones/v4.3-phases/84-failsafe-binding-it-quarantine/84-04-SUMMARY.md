---
phase: 84-failsafe-binding-it-quarantine
plan: 04
subsystem: testing
tags: [ci, github-actions, failsafe, testcontainers, maven, railway, documentation]

requires:
  - phase: 84-01
    provides: "Failsafe bound in backend/pom.xml; all seven ITs green locally"
  - phase: 84-02
    provides: "failsafe-binding.test.sh non-vacuity guard, TEST-08 proof"
  - phase: 84-03
    provides: "TESTCONTAINERS_RYUK_DISABLED on CI test-backend (D-05) and the failure classifier (D-06)"
provides:
  - "Live proof that both test-backend jobs pass end-to-end on a real cold GitHub runner with Failsafe bound"
  - "The D-02 cold-CI measurement and the D-01 refactor threshold + verdict"
  - "CLAUDE.md corrected to the post-fix reality"
  - "Source todo closed with all five unknowns answered"
  - "TEST-07, TEST-08, TEST-09 marked complete"
affects: [85-ci-wiring-integrity, future-backend-it-work]

actuals:
  tokens: 5517
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns: ["cold-CI-only measurement for refactor-threshold decisions (D-02)"]

key-files:
  created: []
  modified:
    - CLAUDE.md
    - .planning/STATE.md
    - .planning/quick/260823-d7k-SUMMARY.md
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md
    - .planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md
  renamed:
    - from: .planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md
      to: .planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md

key-decisions:
  - "Operator approved dispatching Railway CI/CD only (not Cloud Run) for the live cold-runner proof, given the smaller blast radius of a real production deployment on success."
  - "D-01 threshold set at +180s (3 min) delta on the test-backend job wall clock; observed delta was +78s (30s pre-phase -> 108s post-phase) -- refactor NOT justified today."
  - "One cold Railway run judged sufficient evidence for both byte-identical test-backend job blocks (ci-cloudrun.yml and ci-railway.yml are diff-identical per 84-03); Cloud Run was not separately dispatched this phase."
  - "Two of the todo's five original unknowns (cross-IT ordering; V13BackfillMigrationIT repeat-safety) are recorded as only partially answered, not implied closed -- the observed run proved one ordering/one invocation, not exhaustive coverage."

requirements-completed: [TEST-07, TEST-08, TEST-09]

coverage:
  - id: D1
    description: "Both test-backend jobs proven to pass end-to-end on a real cold GitHub runner with Failsafe bound, all seven ITs visible and green"
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "Railway CI/CD run 32923081416 (https://github.com/jaimegag/futbold/actions/runs/32923081416)"
        status: pass
    human_judgment: false
  - id: D2
    description: "D-02 cold-CI measurement taken and D-01 refactor threshold set with a verdict"
    verification:
      - kind: other
        ref: "test-backend wall clock: 30s pre-phase (run 32642872440) vs 108s post-phase (run 32923081416)"
        status: pass
    human_judgment: true
    rationale: "Setting the numeric threshold (+180s) is a judgment call informed by the measurement, not something a test can assert pass/fail on."
  - id: D3
    description: "CLAUDE.md Testing & Verification section rewritten to state the post-fix reality with evidence"
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "scripts/__tests__/doc-links.test.sh"
        status: pass
    human_judgment: true
    rationale: "doc-links.test.sh only proves cited paths resolve; the prose accuracy (all seven ITs named with current state, run id cited, classifier guidance present) was verified by the executor reading the rewritten block, not by an automated content test."
  - id: D4
    description: "Source todo closed with all five unknowns answered; every live citation repointed; TEST-07/08/09 flipped complete"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "pending_present=0, completed_present=1, stale_live_refs=0, full local guard sweep (12 suites) green"
        status: pass
    human_judgment: false

duration: 32min
completed: 2026-08-26
status: complete
---

# Phase 84 Plan 04: Operator Dispatch, D-01 Threshold, and Post-Fix Documentation Reset Summary

**A real cold Railway CI/CD dispatch (run 32923081416) proved `test-backend` passes end-to-end with Failsafe bound — 108s wall clock, all seven ITs green — and CLAUDE.md, STATE.md, and the source todo are all rewritten to state that reality with the run id as evidence.**

## Performance

- **Duration:** 32 min
- **Started:** 2026-08-26T02:13:00Z (approx, continuation from checkpoint)
- **Completed:** 2026-08-26T02:45:21Z
- **Tasks:** 3 (1 checkpoint + 2 auto)
- **Files modified:** 6

## Accomplishments

- Dispatched `Railway CI/CD` (operator-approved, Cloud Run explicitly not authorized) against pushed `main` (`272d458`) and watched it to completion: **all four jobs green** — `test-backend` (108s), `test-scripts` (42s), `test-frontend` (80s), `deploy` (13s).
- Captured the full evidence set required by the plan: run id/URL, per-job outcomes, the seven `Running com.futbold...IT` lines in CI order, the final `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0` / `BUILD SUCCESS` summary, and the maven step's own duration (97s) separate from the job total (108s).
- Fetched (not estimated) a pre-phase `test-backend` duration from the last Railway run before this phase (`32642872440`, 2026-08-23): 30s, zero ITs. Delta: **+78s**.
- Set the D-01 refactor threshold at **+180s (3 min)** on the `test-backend` job; the observed +78s delta is well under it, so **the shared-container refactor is NOT justified today** — recorded as a plain, re-checkable number rather than an adjective.
- Rewrote CLAUDE.md's Testing & Verification warning block (all four parts, per the plan) to state the post-fix reality, the by-name IT ledger, the D-05 (ryuk-disabled-in-CI-only) and D-06 (classifier-banner-first) operational facts, and the D-01 threshold/verdict — all citing the live run id as evidence.
- Closed the source todo (`git mv` pending/ → completed/) with a `## Closed` section answering all five originally-listed unknowns from the observed run; two (cross-IT ordering, `V13BackfillMigrationIT` repeat-safety) are explicitly marked partially-answered rather than implied closed.
- Repointed every live citation of the todo's old path (`CLAUDE.md`, `.planning/STATE.md`, `.planning/quick/260823-d7k-SUMMARY.md`) in the same commit sequence as the move; `doc-links.test.sh` stayed green after the final commit (it transiently failed by design for one commit, documented in that commit's message).
- Marked `TEST-07`, `TEST-08`, `TEST-09` complete in `REQUIREMENTS.md` (checkbox list + traceability table) and named the evidence for each of Phase 84's four ROADMAP success criteria. **Phase 84's own checkbox was deliberately left unflipped** — that transition is a separate deterministic step run after verification, per CLAUDE.md's documented recurring-defect warning.
- Ran the full local guard sweep: all 12 `scripts/__tests__/*.test.sh` suites green, including `doc-links.test.sh`.

## Task Commits

1. **Task 1: Operator dispatch (checkpoint)** — no commit (dispatch + evidence capture only; no files changed)
2. **Task 2: Set D-01 threshold, reset CLAUDE.md** — `c5066ae` (docs)
3. **Task 3: Close todo, repoint citations, flip requirement rows** — `7586587` (docs)

## Live Dispatch Record (Task 1 Evidence)

**Run:** Railway CI/CD [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416), dispatched 2026-08-26T02:32:10Z against pushed `main` at `272d458` (operator-approved; Cloud Run explicitly not authorized this phase).

**Per-job outcomes:**

| Job | Outcome | Duration |
|---|---|---|
| `test-backend` | ✅ success | 108s (maven step alone: 97s) |
| `test-scripts` | ✅ success | 42s |
| `test-frontend` | ✅ success | 80s |
| `deploy` | ✅ success (Railway backend + frontend) | 13s |

**Seven-line IT ledger, as observed in this CI run (order as executed, not 84-01's local order):**

```
2026-08-26T02:33:14.6213246Z [INFO] Running com.futbold.player.PlayerControllerIT
2026-08-26T02:33:37.0160329Z [INFO] Running com.futbold.playerview.PlayerViewControllerIT
2026-08-26T02:33:40.7819241Z [INFO] Running com.futbold.playerview.PlayerViewDeactivatedResolutionIT
2026-08-26T02:33:43.9583633Z [INFO] Running com.futbold.stats.AggregateStatsControllerIT
2026-08-26T02:33:46.9573279Z [INFO] Running com.futbold.tournament.TournamentControllerIT
2026-08-26T02:33:49.9837216Z [INFO] Running com.futbold.tournament.V13BackfillMigrationIT
2026-08-26T02:33:51.8723313Z [INFO] Running com.futbold.match.MatchControllerIT
```

All seven present. Final summary: `[INFO] Tests run: 62, Failures: 0, Errors: 0, Skipped: 0` / `[INFO] BUILD SUCCESS`.

**Classifier banner:** N/A — the run was green, so `Classify backend test failure (infrastructure vs assertion)` (behind `if: failure()`) was correctly **skipped**, exactly as 84-03 designed it (a second red step on an already-green job would add noise, not information).

**D-02 measurement and D-01 verdict:**

| | Job total | Maven step alone |
|---|---|---|
| Pre-phase (run `32642872440`, 2026-08-23, zero ITs) | 30s | 22s |
| Post-phase (run `32923081416`, 2026-08-26, all seven ITs) | 108s | 97s |
| **Delta** | **+78s** | **+75s** |

Threshold agreed: **+180s (3 min)** on the `test-backend` job total, chosen so the seven-container load would need to roughly double the entire pipeline's current ~2-minute wall time before the refactor earns its own phase. **Verdict: the +78s observed delta is well under +180s — the shared/singleton-container refactor is NOT justified today.** No IT was refactored in this plan either way (D-01 honored).

## CLAUDE.md Before/After

**Before** (the block being replaced):

```markdown
- **⚠ No `*IT.java` class runs in CI — `mvn verify` does NOT run them either.** Corrected 2026-08-17 (this previously claimed "CI uses `mvn --batch-mode verify`, which does run them" — that was wrong). Proven by running it: `mvn --batch-mode verify` executed 8 classes / 53 tests, **all `*Test.java`, zero `*IT.java`**, with Failsafe never invoked. Cause: `backend/pom.xml` declares no Failsafe plugin; the effective POM inherits Failsafe from `spring-boot-starter-parent` only inside `<pluginManagement>` (a version pin, never bound to the lifecycle), and Surefire has no `<includes>`, so its defaults (`**/Test*.java`, `**/*Test.java`, `**/*Tests.java`, `**/*TestCase.java`) match no `*IT.java`.
  - **Consequence:** seven Testcontainers ITs have never gated a deploy — `MatchControllerIT`, `PlayerControllerIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`, `TournamentControllerIT`, `V13BackfillMigrationIT`. The CI step is *named* "Run backend unit + Testcontainers ITs", which is what made this hard to spot.
  - **Until fixed:** run an IT explicitly with `mvn -B test -Dtest=ClassName` (Docker required) and say so in the SUMMARY. Never cite a green `mvn verify` as evidence about IT-backed behavior. Tracked in `.planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`.
```

**After** (post-fix reality, evidenced):

```markdown
- **`*IT.java` classes now run in CI — Failsafe is bound.** Corrected 2026-08-26 (this previously
  warned the opposite: that no `*IT.java` class ran in CI and that `mvn verify` did not run them
  either — true from 2026-08-17 until Phase 84 closed it). `backend/pom.xml` now binds the Failsafe
  plugin to both the `integration-test` and `verify` goals with `failIfNoTests=true`, so a `verify`
  matching zero ITs fails the build instead of reporting a silent green (TEST-08's non-vacuity guard,
  `scripts/__tests__/failsafe-binding.test.sh`). `mvn --batch-mode verify` — the exact command both
  `test-backend` jobs run — now executes all seven ITs and fails the deploy gate when one fails.
  **Proven on a real cold GitHub runner, not only locally:** Railway CI/CD run
  [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416) (2026-08-26) —
  `test-backend` passed in 108s (maven step alone 97s), all seven `Running com.futbold...IT` lines
  present in the log, final summary `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`,
  `BUILD SUCCESS`.
  - **Current by-name state, all GREEN, zero quarantined** (as of the run above): `MatchControllerIT`,
    `PlayerControllerIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`,
    `AggregateStatsControllerIT`, `TournamentControllerIT`, `V13BackfillMigrationIT`. [D-03 quarantine
    policy still in force, never fired.]
  - **Current guidance:** `mvn -B verify` (Docker required) now proves IT-backed behavior; `mvn -B
    test` remains fast unit-only. By-name invocation is a narrowing technique, no longer the only
    trustworthy route.
  - **D-05:** reaper disabled in CI `test-backend` job only.
  - **D-06:** a red `test-backend` job prints a classification banner first — read it before assuming
    a defect.
  - **D-01/D-02 threshold:** 30s pre-phase -> 108s post-phase = +78s delta, vs +180s threshold ->
    refactor NOT justified today.
  - Tracked in `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`.
```

(Full text in `CLAUDE.md` § Testing & Verification; abbreviated here for length — see commit `c5066ae` for the exact diff.)

## Files Created/Modified

- `CLAUDE.md` — Testing & Verification warning block replaced with the post-fix reality, IT ledger, D-05/D-06 facts, and D-01 threshold/verdict
- `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` — moved from `pending/`, with a `## Closed — 2026-08-26 (Phase 84)` section answering all five original unknowns
- `.planning/STATE.md` — Carried Forward bullet rewritten from "no Failsafe binding" to the proven post-fix state with run id
- `.planning/quick/260823-d7k-SUMMARY.md` — citation repointed to the completed todo path (narrative untouched, per plan)
- `.planning/REQUIREMENTS.md` — TEST-07, TEST-08, TEST-09 marked `[x]` and `Complete` in both the checkbox list and traceability table
- `.planning/ROADMAP.md` — Phase 84's four success criteria each annotated `**MET**` with evidence; phase checkbox left `[ ]` deliberately

## Decisions Made

- Operator approved dispatching **Railway CI/CD only** — smaller blast radius than Cloud Run, and the two `test-backend` job blocks are byte-identical (84-03), so one cold run is defensible evidence for both files' criterion 4.
- D-01 threshold set at **+180s (3 min)** delta on the `test-backend` job wall clock; observed delta (+78s) is well under it — refactor not justified. This is a re-checkable number, not a permanent verdict: a future IT addition pushing the delta near 180s should trigger re-evaluation.
- Two of the todo's five unknowns are recorded as **partially answered** (cross-IT ordering; `V13BackfillMigrationIT` repeat-safety) rather than implied fully closed, per the plan's explicit instruction to say so plainly where the phase did not fully answer one.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking / sequencing] `doc-links.test.sh` transiently failed between Task 2 and Task 3's commits**
- **Found during:** Task 2's `<verify>` step
- **Issue:** Task 2 rewrites CLAUDE.md's tracking pointer to `.planning/todos/completed/2026-08-17-...md` — a path that does not exist on disk until Task 3 (in the same plan) performs the `git mv`. Running `doc-links.test.sh` immediately after Task 2's commit correctly reports 1 dead-path failure, because that commit alone leaves the pointer referencing a not-yet-created file.
- **Fix:** No code fix needed — this is inherent to the plan's own two-commit sequencing (Task 3's precondition explicitly states "CLAUDE.md already points at the completed-todo path this task creates, so the two edits land in one consistent commit"). Recorded the transient state plainly in Task 2's commit message, then completed Task 3 immediately after in the same execution session, at which point `doc-links.test.sh` returned to green (verified: `=== DOC-LINKS PASSED ===`, 6/0).
- **Files modified:** None beyond the plan's own scope.
- **Verification:** `bash scripts/__tests__/doc-links.test.sh` green after Task 3's commit.
- **Committed in:** `c5066ae` (documents the transient state), resolved by `7586587`.

---

**Total deviations:** 1 (sequencing note, not a bug) — 0 code changes required.
**Impact on plan:** None. The plan itself designed this two-commit sequence deliberately; documenting it here makes the transient red state legible to anyone bisecting `git log` between the two commits rather than mistaking it for a regression.

## Issues Encountered

None — the cold Railway dispatch was green on the first attempt (D-04/D-06's infrastructure-vs-assertion routing was never exercised; the container flakiness measured at planning time did not reproduce this run).

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Phase 84's four ROADMAP success criteria are all evidenced `**MET**`; TEST-07/08/09 are complete in REQUIREMENTS.md.
- **Phase 84's ROADMAP checkbox is deliberately still `[ ]`** — the phase-completion transition (`gsd_run query phase.complete 84`) is a separate step that runs after `/gsd-verify-work` and `/gsd-secure-phase`, per CLAUDE.md's documented recurring-defect warning about premature completion.
- Phase 85 (CI Wiring Integrity) has no file overlap with this plan's changes and can proceed independently once Phase 84 is formally closed.
- No shared-container refactor todo was filed — the D-01 delta (+78s) is well under the +180s threshold. Re-measure on a fresh cold run if a future IT addition changes that.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-26*

## Self-Check: PASSED

- `CLAUDE.md` — FOUND, contains `mvn --batch-mode verify` (1+), `TESTCONTAINERS_RYUK_DISABLED` (1+), zero `todos/pending/2026-08-17-no-failsafe-binding` references.
- `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` — FOUND.
- `.planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` — CONFIRMED ABSENT (moved).
- Commit `c5066ae` — FOUND in `git log --oneline --all`.
- Commit `7586587` — FOUND in `git log --oneline --all`.
- `bash scripts/__tests__/doc-links.test.sh` — PASSED (6/0) at HEAD.
- `bash scripts/__tests__/ci-wiring.test.sh` — PASSED (52/0).
- `bash scripts/__tests__/failsafe-binding.test.sh` — PASSED (33/0).
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` — PASSED (16/0).
- `.planning/REQUIREMENTS.md` — TEST-07/08/09 read `[x]` and `Complete`.
- `.planning/ROADMAP.md` Phase 84 checkbox — confirmed still `[ ]` (unflipped, as required).
