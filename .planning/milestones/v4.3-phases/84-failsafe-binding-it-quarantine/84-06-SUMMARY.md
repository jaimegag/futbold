---
phase: 84-failsafe-binding-it-quarantine
plan: 06
subsystem: testing
tags: [bash, ci-guard, static-analysis, mutation-testing]

# Dependency graph
requires:
  - phase: 84-02
    provides: the original failsafe-binding.test.sh D-03 quarantine ledger loop (assertion 14, 33-assertion baseline)
  - phase: 84-05
    provides: strip_xml_comments()/extract_build_plugins()/extract_named_step() helpers and the 42-assertion suite this plan extends
provides:
  - ledger_offenders() — the D-03 ledger's enforcement path extracted into a parameterized
    function used by BOTH the live check and a synthetic fixture harness, discharging
    84-VERIFICATION.md's only behavior_unverified item (IN-01)
  - a live PASS message that states its own vacuity ("evaluated 0 candidates") instead of
    reading as an unqualified proven pass on a tree with zero @Disabled ITs
  - README.md/[D-14] parity restored at the observed 49-assertion count
affects: []

# Actuals (#2632)
actuals:
  tokens: 3170
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "ledger_offenders(it_files, todo_dir) — same function backs the live check and a
       mktemp-scoped fixture harness, so a fixture proof is evidence about the shipped
       code path, not a copy of its logic"
    - "SUMMARY candidates=<N> offenders=<M> trailer line on function stdout lets a caller
       recover two counters from a single command substitution without a global variable"

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Chose per-case ledger_offenders() calls (one fixture file + shared fixture todo dir per
     case) over one aggregate call across all four fixtures — matches the plan's 'one
     assert_eq per case' instruction and keeps each FAIL message pointing at exactly the
     class that broke, rather than an aggregate count a reader would have to decode."
  - "Encoded the live PASS message's candidate count into the assert_eq label itself (built
     as a conditional string before the call) rather than adding a second always-passing
     assertion for 'candidates == 0' — the vacuity statement is inseparable from the same
     assertion that proves the ledger clean, exactly IN-01's ask."

patterns-established:
  - "A shared helper function that backs both a live check and a fixture harness is the
     durable answer to 'a check whose red path has never executed is indistinguishable from
     a check that cannot go red' (this repo's own stated reason for
     ci-verify-backend-origin.test.sh and ci-classify-backend-failure.test.sh) — apply the
     same shape the next time a static guard's enforcement branch is vacuous on the current
     tree."

requirements-completed: [TEST-08, TEST-09]

coverage:
  - id: D1
    description: "IN-01 closed — the D-03 ledger's three offender verdicts (bare @Disabled, unfiled reason, near-miss todo) and its one accept verdict are each observed against a synthetic fixture run through the exact shipped ledger_offenders() function"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh fixture harness — 4 case assertions + 3 offender-line assert_contains, all observed PASS on the committed tree (Results: 49 passed, 0 failed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Discrimination proof — a ledger stubbed to always report 0 offenders is observed making cases 1/2/4 and their offender-line checks fail; a ledger stubbed to always report 1 offender is observed making case 3 and the live-tree assertion fail. Both directions proven, both reverted to a byte-identical file before commit."
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "manual mutation probes against ledger_offenders(), captured verbatim below (Results: 43 passed, 6 failed; Results: 44 passed, 5 failed), reverted via diff-confirmed byte-identical restore"
        status: pass
    human_judgment: false
  - id: D3
    description: "Live PASS line states its own vacuity: on today's tree (zero @Disabled ITs) the D-03 ledger assertion's label reads 'evaluated 0 candidates', not an unqualified pass"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "scripts/__tests__/failsafe-binding.test.sh live run, quoted verbatim below"
        status: pass
    human_judgment: false
  - id: D4
    description: "README.md/[D-14] parity restored — assertion count 42 -> 49, matching the observed Results: line; ci-wiring.test.sh's [D-14] block confirmed green for this suite"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh — [D-14] failsafe-binding.test.sh PASS line, Results: 52 passed, 0 failed"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-08-26
status: complete
---

# Phase 84 Plan 06: D-03 Ledger Fixture Proof Summary

**Extracted the D-03 quarantine ledger into `ledger_offenders()`, proved all three offender verdicts plus the accept verdict against a synthetic mktemp-scoped fixture, and proved both directions of the guard's sensitivity by stubbing it to always-0 and always-1 — closing 84-VERIFICATION.md's only `behavior_unverified` item with an automated proof instead of a manual one.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-08-26T13:50:40Z (approx., per STATE.md session start)
- **Completed:** 2026-08-26T13:58:32Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- **Task 1:** Extracted the D-03 ledger's `while` loop into `ledger_offenders(it_files, todo_dir)`, called identically by the live check (`ledger_offenders "${IT_FILES}" ".planning/todos/pending/"`) and a new fixture harness immediately after it — the same function backs both, so a fixture proof is evidence about the shipped code path. Added four synthetic fixture classes (`BareDisabledFixtureIT`, `UnfiledDisabledFixtureIT`, `FiledDisabledFixtureIT`, `NearMissDisabledFixtureIT`) and two synthetic todo files, all under a `mktemp -d` directory with a `trap ... EXIT` cleanup, mirroring `ci-classify-backend-failure.test.sh`'s idiom exactly. The live PASS message now states explicitly when it evaluated zero candidates. Suite grew 42 → 49 assertions.
- **Task 2:** Updated `scripts/__tests__/README.md`'s `failsafe-binding.test.sh` section to the observed `49` count (never predicted) and rewrote the D-03 ledger prose from "enforcing by assertion presence" to "enforcing by observed fixture," naming `ledger_offenders()` and the four fixture cases. Confirmed `ci-wiring.test.sh`'s `[D-14]` parity check passes and ran the full DB-free suite sweep with no regressions.

## Task Commits

1. **Task 1: Extract the ledger and observe all three of its verdicts** - `eb89012` (test)
2. **Task 2: Restore count parity and record the discharge** - `89ac91e` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — added `ledger_offenders()`, rewrote the live D-03 call site to use it with a vacuity-stating dynamic PASS label, added the mktemp-scoped fixture harness (4 case assertions + 3 offender-line `assert_contains`); suite 42 → 49 assertions
- `scripts/__tests__/README.md` — `failsafe-binding.test.sh` section: count 42 → 49, D-03 ledger prose revised to describe the fixture harness and the zero-candidates-evaluated behavior

## Decisions Made

- Per-case `ledger_offenders()` calls (one fixture file + the shared fixture todo directory per case) rather than one aggregate call across all four fixtures at once — matches the plan's "one `assert_eq` per case" instruction and keeps each FAIL pointing at exactly the offending class.
- The live PASS message's candidate count is baked into the `assert_eq` label itself (computed as a conditional string immediately before the call), rather than a second, always-passing "candidates == 0" assertion — the vacuity statement is inseparable from the very assertion that proves the ledger clean, which is exactly what IN-01 asked for.

## Deviations from Plan

None - plan executed exactly as written. The two discrimination-proof stubs and the four fixture cases match the plan's task description one-for-one; no Rule 1-4 deviation was needed.

## Discrimination Proofs and RED/GREEN Evidence (verbatim)

### Live ledger PASS line (today's tree, zero `@Disabled` ITs)

```
PASS: [its] D-03 ledger — zero @Disabled ITs on this tree; evaluated 0 candidates (a vacuous pass is stated explicitly, not implied)
```

### Four fixture PASS lines (committed tree)

```
PASS: [its] D-03 ledger fixture — a bare @Disabled with no reason is an offender
PASS: [its] D-03 ledger fixture — an @Disabled with a reason but no filed todo is an offender
PASS: [its] D-03 ledger fixture — an @Disabled with a reason AND a matching todo is accepted
PASS: [its] D-03 ledger fixture — a todo that exists but does not name the class is still an offender
```

(Plus the three `assert_contains` PASS lines proving the offender lines name the offending class: `bare-disabled offender line names BareDisabledFixtureIT`, `unfiled offender line names UnfiledDisabledFixtureIT`, `near-miss offender line names NearMissDisabledFixtureIT` — all PASS.)

### Discrimination proof 1 — `ledger_offenders()` stubbed to always return offenders=0

**Mutated** (`ledger_offenders() { echo "SUMMARY candidates=0 offenders=0"; return; ...`):

```
FAIL: [its] D-03 ledger fixture — a bare @Disabled with no reason is an offender
        expected: 1
        actual:   0
FAIL: [its] D-03 ledger fixture — bare-disabled offender line names BareDisabledFixtureIT
        expected to contain: OFFENDER\ BareDisabledFixtureIT
        actual output:       SUMMARY\ candidates=0\ offenders=0
FAIL: [its] D-03 ledger fixture — an @Disabled with a reason but no filed todo is an offender
        expected: 1
        actual:   0
FAIL: [its] D-03 ledger fixture — unfiled offender line names UnfiledDisabledFixtureIT
        expected to contain: OFFENDER\ UnfiledDisabledFixtureIT
        actual output:       SUMMARY\ candidates=0\ offenders=0
FAIL: [its] D-03 ledger fixture — a todo that exists but does not name the class is still an offender
        expected: 1
        actual:   0
FAIL: [its] D-03 ledger fixture — near-miss offender line names NearMissDisabledFixtureIT
        expected to contain: OFFENDER\ NearMissDisabledFixtureIT
        actual output:       SUMMARY\ candidates=0\ offenders=0

Results: 43 passed, 6 failed
```

Case 3 (`...AND a matching todo is accepted`, expects 0) stayed PASS, as expected — this mutation direction cannot distinguish it. The live-tree assertion also stayed PASS (real tree has 0 offenders regardless).

**Reverted** (`diff scripts/__tests__/failsafe-binding.test.sh` against a pre-mutation copy = 0 before re-run):

```
Results: 49 passed, 0 failed
```

### Discrimination proof 2 — `ledger_offenders()` stubbed to always return offenders=1

**Mutated** (`ledger_offenders() { echo "OFFENDER StubbedFixtureIT: mutation-probe-always-1"; echo "SUMMARY candidates=1 offenders=1"; return; ...`):

```
        OFFENDER StubbedFixtureIT: mutation-probe-always-1
FAIL: [its] D-03 ledger — evaluated 1 @Disabled candidate(s); every one carries a reason AND a filed todo naming it
        expected: 0
        actual:   1
PASS: [its] D-03 ledger fixture — a bare @Disabled with no reason is an offender
FAIL: [its] D-03 ledger fixture — bare-disabled offender line names BareDisabledFixtureIT
        expected to contain: OFFENDER\ BareDisabledFixtureIT
        actual output:       $'OFFENDER StubbedFixtureIT: mutation-probe-always-1\nSUMMARY candidates=1 offenders=1'
PASS: [its] D-03 ledger fixture — an @Disabled with a reason but no filed todo is an offender
FAIL: [its] D-03 ledger fixture — unfiled offender line names UnfiledDisabledFixtureIT
        expected to contain: OFFENDER\ UnfiledDisabledFixtureIT
        actual output:       $'OFFENDER StubbedFixtureIT: mutation-probe-always-1\nSUMMARY candidates=1 offenders=1'
FAIL: [its] D-03 ledger fixture — an @Disabled with a reason AND a matching todo is accepted
        expected: 0
        actual:   1
PASS: [its] D-03 ledger fixture — a todo that exists but does not name the class is still an offender
FAIL: [its] D-03 ledger fixture — near-miss offender line names NearMissDisabledFixtureIT
        expected to contain: OFFENDER\ NearMissDisabledFixtureIT
        actual output:       $'OFFENDER StubbedFixtureIT: mutation-probe-always-1\nSUMMARY candidates=1 offenders=1'

Results: 44 passed, 5 failed
```

Case 3 (the accept case, expects 0) and the live-tree D-03 assertion both FAIL, as required by the acceptance criteria — proving the fixture set catches a ledger that over-reports offenders, not just one that under-reports them.

**Reverted** (`diff scripts/__tests__/failsafe-binding.test.sh` against a pre-mutation copy = 0 before re-run):

```
Results: 49 passed, 0 failed
```

Both mutations were applied to the live file, run, and reverted; each revert was confirmed via `diff` against a pre-mutation copy held in the session scratchpad (outside the repo, per CLAUDE.md) before the suite was re-run. `git status --short` showed no scratch file inside the repository at any point.

## `84-VERIFICATION.md` `human_verification` Item — Discharged

Quoted verbatim from `84-VERIFICATION.md`:

> **test:** Add a synthetic @Disabled IT fixture (empty reason, or a reason with no matching .planning/todos/pending/\*ClassName\*.md file) and re-run failsafe-binding.test.sh
> **expected:** The suite reports a non-zero offender count and fails on assertion 14, naming the offending class
> **why_human:** Zero \*IT.java files are currently @Disabled, so the ledger's while-loop body never executes today — the assertion passes vacuously (IN-01 in 84-REVIEW.md).

**Discharged by automation, not by a human running a manual repro.** The fixture harness added in this plan performs exactly the test described above — a bare `@Disabled` (empty reason) and an `@Disabled` with a reason but no matching todo file — as a permanent, repeatable part of `failsafe-binding.test.sh`, run on every CI push via `[D-14]`. The observed output quoted above (`PASS: [its] D-03 ledger fixture — a bare @Disabled with no reason is an offender`, `PASS: [its] D-03 ledger fixture — an @Disabled with a reason but no filed todo is an offender`, both with the offending class named in the accompanying `assert_contains`) is the "non-zero offender count... naming the offending class" the verification item asked for — proven against the exact shipped `ledger_offenders()` function, not a hand-run one-off repro that leaves no permanent guard behind.

## Full Local Guard Sweep

| Suite | Result |
|---|---|
| `failsafe-binding.test.sh` | 49 passed, 0 failed |
| `ci-wiring.test.sh` | 52 passed, 0 failed (`[D-14]` PASS for `failsafe-binding.test.sh`) |
| `doc-links.test.sh` | 6 passed, 0 failed |
| `ci-classify-backend-failure.test.sh` | 16 passed, 0 failed |
| `ci-verify-backend-origin.test.sh` | 29 passed, 0 failed |
| `confirm-target.test.sh` | 124 passed, 0 failed |
| `csv-cleanup.test.sh` | 13 passed, 0 failed |
| `db-import-local.test.sh` | 4 passed, 0 failed |
| `deploy-cloudrun-resolution.test.sh` | 39 passed, 0 failed |
| `identity-scrub.test.sh` | 45 passed, 0 failed |
| `seed-demo.test.sh` | 48 passed, 0 failed |

`db-migration.integration.test.sh` was NOT run — per this plan's `<bookkeeping>` instructions it is explicitly out of scope (it timed out for the 84-05 executor previously and requires a live ephemeral `postgres:16` container; this macOS box has no `timeout` binary, per CLAUDE.md's noted gap). Not treated as a blocker or a failure of this plan.

`maven_calls=4` in `failsafe-binding.test.sh` — all four hits are prose (a comment explaining the suite's history, the `VERIFY_CMD` string literal the suite asserts against, a comment explaining the anchored-match rationale, and a `grep -n` pattern string used to order two workflow lines). No new maven invocation was added; the suite still never shells out to `mvn`.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 84-VERIFICATION.md's only `behavior_unverified` item (IN-01, the D-03 ledger's unexercised enforcement path) is now discharged with an automated, repeatable proof rather than a one-off manual repro.
- TEST-09's empty-probe and adjacency-probe coverage dispositions (from this plan's `<coverage_probe_disposition>`) are both resolved: the live PASS line states its own vacuity, and the near-miss fixture case proves adjacency isn't collapsed into acceptance.
- Per this plan's scope, the phase's ROADMAP checkbox, Criterion 2 status, and REQUIREMENTS.md TEST-08/TEST-09 statuses were deliberately NOT changed here — that happens after `/gsd-verify-work` re-verifies this plan alongside 84-05's closure of CR-01/CR-02/IN-05/WR-01.
- `scripts/__tests__/README.md` and `ci-wiring.test.sh`'s `[D-14]` parity check are in sync at 49 assertions for `failsafe-binding.test.sh`.

## Self-Check: PASSED

Both key-files (`scripts/__tests__/failsafe-binding.test.sh`, `scripts/__tests__/README.md`) confirmed present on disk. Both task commits (`eb89012`, `89ac91e`) confirmed present in `git log --oneline --all`. Suite re-run on the final committed tree: `Results: 49 passed, 0 failed`.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-26*
