---
phase: 84-failsafe-binding-it-quarantine
fixed_at: 2026-08-28T00:00:00Z
review_path: .planning/phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 1
status: partial
---

# Phase 84: Code Review Fix Report

**Fixed at:** 2026-08-28
**Source review:** .planning/phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope (fix_scope: critical_warning — WR-01, WR-02, WR-03): 3
- Fixed: 3
- Skipped (out of scope, not attempted): 1 (IN-01)

**Isolation note:** `workflow.use_worktrees` is `false` in `.planning/config.json`, so per the
documented opt-out this run edited and committed directly on `main` in the main checkout — no
worktree, no temp branch, no recovery sentinel were created. This is also the safe path here: the
suite's own verification gate (`scripts/__tests__/failsafe-binding.test.sh`) was run from the main
checkout, so the pass/fail counts below are reproducible from the tree exactly as committed.

## Honesty Notes (per this phase's history of falsified claims)

- **WR-01:** I did not just apply the reviewer's literal suggested patch. Adding `exit 2` to
  `bypass_subject()`/`healthy_subject()` alone (the review's literal "Fix:" snippet) does **not**
  actually halt the script on macOS's bash 3.2 (the only bash on this box — no Homebrew bash
  installed, confirmed via `which bash` / `ls /opt/homebrew/bin/bash`): under `set -e`, a failing
  command substitution used as a bare `case "$(f)" in` word does **not** propagate its exit status
  — I proved this with an isolated repro (`case "$(f)" in x) ... esac; echo reached` prints
  "reached" and exits 0 even though `f` calls `exit 2`). So I additionally split the dispatch call
  into its own assignment statement (`BSUBJ="$(bypass_subject "${BID}")"`) before the `case`, which
  I verified **does** propagate under `set -e` (isolated repro: exit code 2, "reached" never
  printed), plus added a defensive `*)` branch in the consuming `case` as well. I then reproduced
  the exact bug scenario from REVIEW.md (`pom-relocate-bare`, `typo-no-prefix`, `wf-skipITs`) against
  the fixed dispatch function and confirmed it now halts immediately at the malformed id with exit
  code 2, rather than silently reusing the previous iteration's `BSRC`/`BEXT` as the review
  demonstrated pre-fix.
- **WR-02:** Verified by an isolated before/after repro using the real `assert_eq` implementation
  and a stub `workflow_gate_offenders` matching the real function's parse-failure contract exactly
  (`OFFENDER wf-parse-failed` / `SUMMARY offenders=1`). Observed `FAIL_COUNT=2` for one root cause
  before the fix, `FAIL_COUNT=1` after — not reasoned about, actually run.
- **WR-03:** Verified live: added the `SameLineDisabledFixtureIT` fixture the review's Fix section
  named and ran it through the shipped `ledger_offenders()` (not a copy). Pre-fix reasoning matches
  the review's own analysis (the old anchor requires `@Disabled` to be the line's first token,
  which `@Test @Disabled("...")` never is). Post-fix, the full suite run shows
  `candidates=1`/`offenders=1` for this fixture and the `OFFENDER SameLineDisabledFixtureIT` line —
  observed directly in `Results: 33 passed, 0 failed`, not asserted from memory. I also re-verified
  the three existing false-positive-guard fixtures (`CommentedDisabledFixtureIT`,
  `ConditionalDisabledFixtureIT`) still report `candidates=0` with the loosened anchor — the
  loosened regex could plausibly have reopened one of those, and it did not.
- I did **not** run `ci-wiring.test.sh` (it self-runs every DB-free suite and takes over 2 minutes
  per the project's own instructions) — I instead re-ran the exact awk/grep extraction
  `ci-wiring.test.sh`'s `readme_assertion_count_for()` uses against the updated README.md by hand
  and confirmed it now yields `33`, matching the suite's actual `Results: 33 passed` line. This is
  the specific mechanism that would otherwise go red; I did not execute the full D-14 block.
- All three fixes were verified with `git diff --exit-code -- backend/pom.xml .github/workflows/`
  after each commit — confirmed clean (no live pom/workflow file left mutated by the corpus
  fixture derivation, which writes only to a `mktemp` dir).

## Fixed Issues

### WR-01: Corpus dispatch functions have no default case

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
**Commit:** `006d33d`
**Applied fix:** Added a `*)` default branch to both `bypass_subject()` and `healthy_subject()`
that prints a `FATAL:` message to stderr and exits 2 (per the review's suggested fix). Additionally
— beyond the review's literal snippet, because the snippet alone does not halt execution under this
box's bash 3.2 when invoked as `case "$(fn)" in` — split each of the two consuming loops
(`BYPASS_CORPUS`/`HEALTHY_CORPUS`) so the dispatch call is captured as its own statement
(`BSUBJ="$(bypass_subject "${BID}")"` / `HSUBJ="$(healthy_subject "${HID}")"`) before the
consuming `case`, which does propagate a non-zero exit under `set -e`, and added a defensive `*)`
branch to each consuming `case` as well. Verified with an isolated repro reproducing the review's
exact `pom-relocate-bare` / `typo-no-prefix` / `wf-skipITs` sequence: the fixed version now halts
at the malformed id (exit 2) instead of silently reusing the prior iteration's `BSRC`/`BEXT`. Full
suite: `Results: 33 passed, 0 failed` (post all three fixes; see WR-03 below for why 33, not 30).

### WR-02: Workflow YAML parse failure double-counted

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
**Commit:** `6f4a64f`
**Applied fix:** Removed the redundant `FAIL_COUNT` increment and `FAIL:`-prefixed message in the
outer `if ! WF_JSON=...; then ... fi` branch (replaced with a `NOTE:`-prefixed informational
message, no counter bump), per the review's second suggested option ("drop the outer `FAIL_COUNT`
increment entirely and let `workflow_gate_offenders`'s own `wf-parse-failed` offender... be the
single source of truth"). Verified with an isolated before/after repro using a stub matching the
real `workflow_gate_offenders` parse-failure contract: `FAIL_COUNT` went from 2 (double-counted) to
1 (single root cause, single failure) for the identical simulated parse failure. Not exercised on
the live tree (both real workflow files parse fine), so this only changes behavior on a genuinely
broken workflow file — confirmed no regression to the current `30`(pre-WR-03)/`33`(final) passing
count.

### WR-03: D-03 quarantine ledger misses same-line `@Test @Disabled(...)` style

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`, `scripts/__tests__/README.md`
**Commit:** `971837e`
**Applied fix:** Loosened `DISABLE_SHAPE` from a line-position anchor
(`^[[:space:]]*@(...)?Disabled(...)`) to an annotation-boundary anchor
(`(^|[[:space:]])@(...)?Disabled([[:space:]]*\(|[[:space:]]*$|[[:space:]]+@)`), per the review's
suggested regex. Added a new fixture, `SameLineDisabledFixtureIT` (`@Test @Disabled("flaky")` on
one line), plus three new assertions proving it is seen as a candidate and reported as an offender
(no filed todo names it) — following the exact pattern the WR-04/84-12 fixtures already established.
Re-verified the two existing false-positive guards (`CommentedDisabledFixtureIT`,
`ConditionalDisabledFixtureIT`) still report `candidates=0` with the loosened regex — confirmed live,
not assumed. Updated `scripts/__tests__/README.md`'s `failsafe-binding.test.sh` section from
"**30 assertions.**" to "**33 assertions.**" (with a one-line note on why) so `ci-wiring.test.sh`'s
D-14 README-parity check (which re-runs this suite and diffs its observed `Results: N passed`
against this exact `**N assertions.**` string) does not go red on the next CI push. Verified the
D-14 extraction regex by hand against the updated README (`awk`+`grep` matching
`readme_assertion_count_for()`'s own logic) — yields `33`, matching the suite's actual output.
Did not touch `CLAUDE.md`'s historical `Results: 30 passed, 0 failed` citations — those are
point-in-time records tied to specific past `84-XX-SUMMARY.md` documents (84-16, 84-17, 84-11,
etc.), not "current state" claims, and are out of scope for this fix.

## Skipped Issues (out of scope by fix_scope)

### IN-01: `ASSERT_PATTERN`'s "stack-frame anchor" comment overstates the regex

**File:** `scripts/ci-classify-backend-failure.sh:88-107`
**Reason:** `fix_scope` for this run is `critical_warning`, which excludes Info-severity findings
by design. Not attempted. The finding itself is a comment-precision issue (the implementation is
functionally correct for its measured cases; only the header comment's framing overstates the
guarantee), so it carries no functional risk while unfixed.

## Verification Summary

- `bash -n scripts/__tests__/failsafe-binding.test.sh` — syntax OK after each of the three edits.
- `bash scripts/__tests__/failsafe-binding.test.sh` — final run: **`Results: 33 passed, 0 failed`**
  (up from the pre-fix `30 passed, 0 failed`; the delta is exactly the 3 new WR-03 fixture
  assertions — WR-01 and WR-02 changed control flow and reporting, not assertion count).
  `BYPASS_CORPUS`/`HEALTHY_CORPUS` non-vacuity floors unchanged at 48/16.
- `git diff --exit-code -- backend/pom.xml .github/workflows/` — clean after every commit; no live
  pom/workflow file was left mutated by the corpus fixture derivation.
- `git status --short` — clean working tree after the third commit.
- Ran from the main checkout (no worktree — `workflow.use_worktrees: false`), so these results are
  reproducible by re-running the same command against the current `main` HEAD.
- Did not run `ci-wiring.test.sh` (self-runs every DB-free suite, 2+ minutes per project
  instructions); instead independently verified the one mechanism in it that this change could
  break (D-14's README-assertion-count parity check) by replicating its extraction logic by hand
  against the updated README — see Honesty Notes above.
- Did not run `mvn` (backend) or `npm` (frontend) — this fix touched only bash test-guard scripts
  and a markdown README, no application source.

---

_Fixed: 2026-08-28_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
