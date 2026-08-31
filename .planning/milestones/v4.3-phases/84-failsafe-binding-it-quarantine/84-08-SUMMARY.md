---
phase: 84-failsafe-binding-it-quarantine
plan: 08
subsystem: testing
tags: [documentation, ci-guard, maven, github-actions]

# Dependency graph
requires:
  - phase: 84-05
    provides: four mutation-proven silent-unbind closures (CR-01, CR-02, IN-05, WR-01) in failsafe-binding.test.sh
  - phase: 84-06
    provides: ledger_offenders() fixture harness discharging IN-01, the D-03 ledger's only behavior_unverified item
  - phase: 84-07
    provides: D-06 classifier reachability/discrimination proofs (WR-02, WR-03, IN-04, WR-04, IN-02, IN-03)
provides:
  - CLAUDE.md § Testing & Verification stating only what has been observed, with every retained
    claim paired one-to-one to a recorded mutation proof in an 84-0N-SUMMARY.md
  - the mvn -B test / test-backend job contradiction (IN-06) removed
  - the two structural non-coverages (local mvn verify with a skip flag; parent-POM change) stated
    explicitly, with a do-not-delete note on the local <execution id="integration-tests">
affects: []

# Actuals (#2632)
actuals:
  tokens: 2800
  tasks: 2
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Enumerate observed guard coverage as a list of (mutation, SUMMARY citation, Results: line)
       triples rather than an unqualified prose guarantee — a claim with no matching proof in a
       recorded SUMMARY is deleted, not softened, per this plan's must_haves."

key-files:
  created: []
  modified:
    - CLAUDE.md

key-decisions:
  - "Kept the enumerated-shapes list scoped to what 84-05/84-06 actually proved (five shapes) rather
     than restating every finding in 84-VERIFICATION.md's Anti-Patterns table — WR-05/WR-06/WR-07
     are bookkeeping fixes, not silent-unbind shapes the guard catches, so they were left out of the
     enumeration by design (the plan's must_haves ask specifically about 'silent-unbind shapes')."
  - "Did not re-dispatch a CI workflow or run maven in Task 2's sweep, per the plan's explicit
     instruction — this gap-closure set changed no maven behavior (backend/pom.xml's only edit
     across 84-05..84-08 was its comment block), and Criteria 1/3/4 already hold on Railway run
     32923081416."

patterns-established: []

requirements-completed: [TEST-07, TEST-08, TEST-09]

coverage:
  - id: D1
    description: "CLAUDE.md's § Testing & Verification rewritten so every retained guard-coverage claim pairs one-to-one with a recorded mutation proof in 84-05-SUMMARY.md or 84-06-SUMMARY.md; the mvn -B test / test-backend contradiction (IN-06) is gone; the two structural non-coverages are stated explicitly; the D-06 and D-03 paragraphs match what 84-07 and 84-06 delivered"
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh — PASS: all 75 checkable cited paths resolve; Results: 6 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D2
    description: "Final sweep: all four gates this phase touched (failsafe-binding.test.sh, ci-classify-backend-failure.test.sh, ci-wiring.test.sh, doc-links.test.sh) green with numbers recorded; both workflows' test-backend job blocks still byte-identical; every 84-VERIFICATION.md gap and behavior-unverified item accounted for by name"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "See Final Sweep and Gap-Closure Ledger sections below for the four verbatim Results: lines and the [D-11]/[D-14] PASS lines"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-08-26
status: complete
---

# Phase 84 Plan 08: CLAUDE.md Evidence Realignment Summary

**CLAUDE.md's § Testing & Verification now states only what `failsafe-binding.test.sh` and `ci-classify-backend-failure.test.sh` have been *observed* to catch — each claim paired to a named mutation proof in 84-05/84-06/84-07's SUMMARYs — resolves the `mvn -B test` / `test-backend` contradiction (IN-06), and names the two things the guard structurally cannot cover, closing the overclaim verification falsified.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-26T14:15:00Z (approx.)
- **Completed:** 2026-08-26T14:30:00Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments

- **Task 1:** Rewrote the backend/IT portion of CLAUDE.md § Testing & Verification. Resolved IN-06
  (the `Backend tests:` bullet no longer claims the unit-only command is what CI's `test-backend`
  job covers). Replaced the unqualified TEST-08 guarantee with an enumerated list of five
  silent-unbind shapes `failsafe-binding.test.sh` has been *observed* to catch, each with a
  one-clause pointer to the `84-05-SUMMARY.md`/`84-06-SUMMARY.md` mutation proof that backs it, and
  stated plainly that the guard was itself found bypassable on 2026-08-26. Added an explicit
  two-item boundary statement (local `mvn verify` with a skip flag; a future parent-POM change,
  with a do-not-delete note on the local `<execution id="integration-tests">`). Refreshed the D-06
  classifier paragraph to the post-84-07 verdict semantics (INFRASTRUCTURE now reachable, evidence
  sanitised) and the D-03 quarantine paragraph to state the ledger's enforcement path is exercised
  against synthetic fixtures.
- **Task 2:** Ran the full local gate set — `failsafe-binding.test.sh` (49/0), `ci-classify-backend-failure.test.sh`
  (21/0), `ci-wiring.test.sh` (52/0, `[D-11]`/`[D-14]` both green for both suites), `doc-links.test.sh`
  (6/0, 75 cited paths resolve). Confirmed both workflows' `test-backend` job blocks are still
  byte-identical. Built the gap-closure ledger below covering every `84-VERIFICATION.md`
  `gaps.missing` entry and the one `behavior_unverified_items` entry. Confirmed `frontend/` was not
  touched by this gap-closure set (0 files changed since `dafb917`), so the frontend test gate does
  not apply. Ran no maven and dispatched no workflow — this set changed no maven behavior and
  Criteria 1/3/4 already hold on Railway run 32923081416.

## Task Commits

1. **Task 1: Rewrite § Testing & Verification against recorded evidence only** - `4dec8a4` (docs)

**Plan metadata:** commit to follow (docs: complete plan)

_Note: Task 2 performed no file edits — it ran the verification sweep and recorded its findings in
this SUMMARY; there is no separate task commit for it._

## Files Created/Modified

- `CLAUDE.md` — § Testing & Verification backend/IT bullets rewritten: contradiction removed,
  guarantee replaced with an evidenced enumeration, boundary statement added, D-06/D-03 paragraphs
  refreshed

## Decisions Made

- Scoped the enumerated-shapes list to the five silent-unbind mutations 84-05/84-06 actually proved,
  rather than folding in bookkeeping-only findings (WR-05 dangling citations, WR-06 corrupted
  README block, WR-07 `permissions:` addition) — those are not silent-unbind shapes the guard
  *catches*, so listing them there would misrepresent what the enumeration is for.
- Ran no maven and dispatched no workflow in the Task 2 sweep, per the plan's explicit instruction:
  this gap-closure set (84-05 through 84-08) changed no maven behavior — `backend/pom.xml`'s only
  edit across the set was its comment block — and Criteria 1, 3, and 4 already hold on Railway
  CI/CD run 32923081416. Re-dispatching would re-prove something already proven at the cost of
  seven container starts.

## Claim-to-Proof Pairing Table

Every enumerated silent-unbind shape CLAUDE.md now claims the guard catches, paired to the SUMMARY
and `Results:` line that proves it:

| Claim in CLAUDE.md | SUMMARY file | `Results:` line proving it |
|---|---|---|
| Failsafe `<plugin>` relocated into `<pluginManagement>` (CR-01) | `84-05-SUMMARY.md` Task 1 | `Results: 30 passed, 5 failed` mutated / `35 passed, 0 failed` reverted |
| Test-skipping flag appended to either workflow's `mvn` line (CR-02) | `84-05-SUMMARY.md` Task 2 Mutation A | `Results: 39 passed, 2 failed` mutated / `41 passed, 0 failed` reverted |
| Execution-level `<configuration>` added to the Failsafe plugin (WR-01 divergence) | `84-05-SUMMARY.md` Task 3 | `Results: 41 passed, 1 failed` mutated / `42 passed, 0 failed` reverted |
| `shell: bash` removed from the maven step alone (IN-05) | `84-05-SUMMARY.md` Task 2 Mutation C | `Results: 40 passed, 1 failed` mutated / `41 passed, 0 failed` reverted |
| `@Disabled` IT with a bare/unfiled reason (D-03 ledger, IN-01) | `84-06-SUMMARY.md` | `Results: 49 passed, 0 failed` — all four fixture cases (bare, unfiled, filed/accepted, near-miss) observed PASS |

No claim in the enumeration lacks a matching row above — this is the full set; nothing was softened
instead of deleted.

## Boundary and Contradiction Statements Quoted

- **Locally-run `mvn verify` with a skip flag — not covered by any repo-side check:** "A developer
  running `mvn verify` locally with a test-skipping flag still gets `BUILD SUCCESS` with zero ITs
  executed: the flag short-circuits Failsafe before it scans, so `failIfNoTests` never fires
  (`84-REVIEW.md` § CR-02 has the captured maven output). Nothing in this repository inspects a
  local invocation — the static guard only pins the *CI* workflow files' text."
- **Local `<execution id="integration-tests">` must not be deleted:** "The local
  `<execution id="integration-tests">` in `backend/pom.xml` is deliberately redundant insurance
  against a future parent-version change to that binding, and **must not be deleted** — see the
  pom's own Failsafe comment and `84-05-PLAN.md` § `<wr01_decision>`. No guard in this repository
  can see a parent-POM change (`~/.m2` is not a repo file)."
- **`mvn -B test` bullet, revised (IN-06 resolved):** "`cd backend && mvn -B test` runs
  `*Test.java` only — the fast, unit-only subset, no Docker needed. CI's `test-backend` job in both
  workflows runs the superset `mvn --batch-mode verify` (see below), which additionally executes the
  seven `*IT.java` Testcontainers integration tests. Run `mvn -B test` locally when backend code
  changes; on its own it proves nothing about IT-backed behavior." `grep -n "mvn -B test" CLAUDE.md`
  confirms no remaining bullet claims the unit-only command is what CI's `test-backend` job covers —
  both occurrences (the Backend tests bullet and the Current guidance sub-bullet) state the opposite
  explicitly.

## Gap-Closure Ledger

Every entry from `84-VERIFICATION.md`'s `gaps.missing` list and its `behavior_unverified_items`
block, by name, with the plan/task that closed it and the observed evidence:

| Entry (from 84-VERIFICATION.md) | Closed by | Evidence |
|---|---|---|
| **[gaps.missing 1]** Scope `extract_failsafe_block`/`extract_build_plugins` to `<build><plugins>` only, excluding `<pluginManagement>`, and assert the plugin lives there (CR-01 fix) | **84-05, Task 1** | `strip_xml_comments()` + `extract_build_plugins()` added; `Results: 30 passed, 5 failed` mutated / `35 passed, 0 failed` reverted — closed, not deferred |
| **[gaps.missing 2]** Replace the unanchored `VERIFY_CMD` substring match with an exact-line match or an explicit skip-flag-absence assertion (CR-02 fix) | **84-05, Task 2** | CI-invocation assertion anchored to the exact verify line; skip-flag-absence assertion added over a comment-stripped job-block view; `Results: 39 passed, 2 failed` mutated / `41 passed, 0 failed` reverted — closed, not deferred |
| **[gaps.missing 3]** Re-run the suite, update its observed assertion count in `scripts/__tests__/README.md`, and re-run `ci-wiring.test.sh`'s `[D-14]` reconciliation | **84-05 (33→42), 84-06 (42→49), 84-07 (README section for the other suite, 16→21)** | `scripts/__tests__/README.md` counts updated from each plan's own observed `Results:` line at every step; `ci-wiring.test.sh`'s `[D-14]` confirmed PASS for both suites in this plan's final sweep (`Results: 52 passed, 0 failed`) — closed, not deferred |
| **[behavior_unverified_items 1]** The D-03 quarantine ledger (assertion 14) rejects a bare/unreasoned `@Disabled` or one missing a matching todo file — flagged `why_human` because zero ITs are `@Disabled` on the live tree, so the loop body never executes | **84-06, Task 1** | `ledger_offenders()` extracted and proven against a synthetic mktemp-scoped fixture harness (4 case assertions + 3 offender-line `assert_contains`), plus two discrimination-direction stubs (always-0, always-1) both proven to break the fixture assertions in the expected direction — `Results: 49 passed, 0 failed` on the committed tree — discharged by automation, not a one-off manual repro |

No entry from `84-VERIFICATION.md`'s `gaps.missing` list or `behavior_unverified_items` block is
omitted from this table, and none is marked "not closed."

## Final Sweep — Verbatim `Results:` Lines

| Suite | Result |
|---|---|
| `failsafe-binding.test.sh` | `Results: 49 passed, 0 failed` |
| `ci-classify-backend-failure.test.sh` | `Results: 21 passed, 0 failed` |
| `ci-wiring.test.sh` | `Results: 52 passed, 0 failed` — `[D-11]` and `[D-14]` both PASS for `failsafe-binding.test.sh` and `ci-classify-backend-failure.test.sh` |
| `doc-links.test.sh` | `Results: 6 passed, 0 failed` — `PASS: all 75 checkable cited paths resolve` |

`JOB-BLOCKS-BYTE-IDENTICAL` printed — `diff` of the `test-backend:` job block between
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml` is empty, so
`84-VERIFICATION.md` Criterion 4's evidence-by-equivalence argument still stands after this phase's
workflow edits.

**Why no maven run and no workflow dispatch:** this gap-closure set (84-05 through 84-08) changed no
maven behavior — `backend/pom.xml`'s only edit across the whole set was its comment block — and
Criteria 1, 3, and 4 already hold on Railway CI/CD run 32923081416 (`Tests run: 62, Failures: 0,
Errors: 0`, `BUILD SUCCESS`), so a re-dispatch would re-prove something already proven at the cost
of seven container starts.

**Frontend touch check:** `frontend_touched=0` (`git diff --name-only dafb917..HEAD -- frontend/`
returns zero files) — the frontend test gate does not apply to this gap-closure set.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- CLAUDE.md's guard-coverage claims are now fully evidenced; every enumerated shape traces to a
  named mutation proof and no claim was left unpaired.
- Per this plan's `<hard_prohibitions>`, `.planning/ROADMAP.md` Criterion 2 and
  `.planning/REQUIREMENTS.md` TEST-07/08/09 statuses were NOT changed by this plan — confirmed via
  `git diff .planning/ROADMAP.md .planning/REQUIREMENTS.md` returning empty before this commit. That
  transition belongs to `/gsd-verify-work` re-verification, which should now find the enumeration
  fully evidenced, the two structural boundaries stated, and all four gates green.
- This is the last plan in the 84-05..84-08 gap-closure set. Phase 84 is ready for
  `/gsd-verify-work 84` to re-run.

## Self-Check: PASSED

`CLAUDE.md` confirmed present on disk with the rewritten § Testing & Verification section. Task
commit `4dec8a4` confirmed present in `git log --oneline --all`. `doc-links.test.sh` re-run on the
final committed tree: `Results: 6 passed, 0 failed`, `PASS: all 75 checkable cited paths resolve`.
All four final-sweep suites re-confirmed green in the table above. `git diff .planning/ROADMAP.md
.planning/REQUIREMENTS.md` confirmed empty.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-26*
