---
phase: 84-failsafe-binding-it-quarantine
fixed_at: 2026-08-28T00:00:00Z
review_path: .planning/phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
iteration: 2
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 84: Code Review Fix Report

**Fixed at:** 2026-08-28
**Source review:** .planning/phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
**Iteration:** 2

**Summary:**
- Findings in scope (`fix_scope: all` — WR-01, WR-02, WR-03, IN-01): 4
- Fixed: 4 (3 carried forward from iteration 1, unchanged; 1 newly fixed this pass — IN-01)
- Skipped: 0

**Isolation note:** `workflow.use_worktrees` is `false` in `.planning/config.json`, so per the
documented opt-out this run edited and committed directly on `main` in the main checkout — no
worktree, no temp branch, no recovery sentinel were created. All verification below (test suites,
`git diff --exit-code`) ran from that same main checkout, so the results are reproducible from the
tree exactly as committed.

## Carried Forward From Iteration 1 (verified present, not re-applied)

These three were fixed and committed in the first pass. I confirmed each commit exists in
`git log` before starting this pass and made no further changes to them.

### WR-01: Corpus dispatch functions have no default case

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
**Commit:** `0c35a3f`
**Status:** fixed (iteration 1, verified still present)

### WR-02: A workflow YAML parse failure double-counted

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
**Commit:** `6933357`
**Status:** fixed (iteration 1, verified still present)

### WR-03: D-03 quarantine ledger misses same-line `@Test @Disabled(...)` style

**Files modified:** `scripts/__tests__/failsafe-binding.test.sh`, `scripts/__tests__/README.md`
**Commit:** `be7e60e`
**Status:** fixed (iteration 1, verified still present)

## Fixed Issues (this pass)

### IN-01: `ASSERT_PATTERN`'s "stack-frame anchor" comment overstated what the regex enforced

**File:** `scripts/ci-classify-backend-failure.sh`
**Commit:** `0c0e211`

**Route chosen: (a) — tightened the pattern to a real per-line stack-frame anchor**, not the softer
comment-only route (b). Per the review's own guidance, I only took the behavioral route because I
could verify it against the project's stated evidence standard (a real captured log, not just
hand-written fixtures) — see Verification below. The suite's own real-capture fixture (fixture 10,
copied verbatim from a genuine `mvn -B test` run per its header comment) was the concrete thing that
made this verifiable.

**Applied fix:**
- Changed `ASSERT_PATTERN`'s last alternative from the unanchored substring `at com\.futbold\.` to
  `^[[:space:]]*at com\.futbold\.` — matching only a line that *starts* (after optional leading
  whitespace, matching real Java stack-trace tab indentation) with `at com.futbold.`, i.e. an actual
  frame, not any line that happens to contain the substring anywhere.
- Rewrote the surrounding comment block (`scripts/ci-classify-backend-failure.sh:88-107`) to
  describe what the tightened pattern now actually does, and to record the fix's own history
  honestly: before this change the pattern was a bare substring match that happened to classify
  every case in this repo correctly (because no real captured log here contains that substring
  outside a genuine frame line), but it would also have matched a prose line merely mentioning
  "at com.futbold." for unrelated reasons — exactly the gap IN-01 identified.
- Left `CLAUDE.md:207`'s parallel claim ("via a stack-frame anchor rather than a class-name
  mention...") **unchanged**. That sentence is now accurate given the tightened pattern — verified,
  not assumed (see below) — so per the in01_guidance instructions it should be left alone when
  route (a) is taken and confirmed correct.

**Verification (what was observed vs. reasoned about):**

1. **Real-capture regression check — observed, not assumed.** Fixture 10 in
   `scripts/__tests__/ci-classify-backend-failure.test.sh` (lines ~258-266) is, per its own header
   comment, copied verbatim from a real captured `mvn -B test -Dtest=V13BackfillMigrationIT` log and
   contains the literal line `\tat com.futbold.tournament.V13BackfillMigrationIT.backfills...` (a
   real tab-indented stack frame, confirmed with `cat -e -t` before editing). Re-ran
   `bash scripts/__tests__/ci-classify-backend-failure.test.sh` after the pattern change:
   **`Results: 23 passed, 0 failed`** — identical to the pre-fix count, including
   `[f10] a genuine test error ... classified TEST FAILURE, not UNKNOWN`. This is the one case in
   the suite that depends on the `at com\.futbold\.` alternative matching a real frame, and it still
   matches after tightening.
2. **Behavioral improvement — proven with an isolated repro, not just reasoned about.** I built a
   throwaway log line in the session scratchpad (`[INFO] Container startup began at com.futbold.
   internal marker, unrelated to any test frame`, deleted immediately after) and ran both the old
   and new patterns against it with `grep -cE`:
   - Old (unanchored) pattern: **1 hit** — a false match on prose that merely contains the
     substring, exactly the failure mode IN-01 described.
   - New (anchored) pattern: **0 hits** — correctly rejected.
   This is the concrete evidence that the fix closes a real gap, not just a comment fix.
3. **No unintended new matches on the real infrastructure-side data.** Grepped every occurrence of
   `com.futbold` across the test fixtures (`grep -n "com\.futbold"
   scripts/__tests__/ci-classify-backend-failure.test.sh`) — the only line containing the literal
   substring `at com.futbold.` (as opposed to `in com.futbold.` / `-- in com.futbold.` on other
   lines) is fixture 10's real tab-indented frame. No fixture relies on the old unanchored behavior.
4. **No regression to the sibling suite.** `bash scripts/__tests__/failsafe-binding.test.sh` (not
   touched by this change) still reports **`Results: 33 passed, 0 failed`** — confirms iteration 1's
   gains were not disturbed and this file is genuinely independent of that one.
5. **No live pom/workflow file was mutated.** `git diff --exit-code -- backend/pom.xml
   .github/workflows/` — clean, both before and after this commit.
6. **`CLAUDE.md:207` claim re-checked, not assumed true because route (a) was chosen.** The sentence
   ("via a stack-frame anchor rather than a class-name mention, since the class name appears on both
   sides of a real infrastructure failure too") is now an accurate description of the implementation
   — confirmed by re-reading the tightened pattern and the fixture-10/INFRA_PATTERN evidence in
   points 1–3 above. Left unedited.

**What I did NOT verify (stated plainly, per the honesty requirement):** I did not re-run the
"independently-captured infrastructure failure (bogus Ryuk image tag)" mentioned in the existing
comment and in `84-12-SUMMARY.md` — that capture is not stored as a repo fixture (it was an ad hoc
Docker-environment repro at plan time), and reproducing it would require deliberately breaking local
Docker, which is out of scope for a comment/regex tightening fix. My real-capture evidence is limited
to fixture 10 (assertion side) plus the existing INFRA_PATTERN fixtures already in the suite
(infrastructure side, unaffected by this change since it only touches `ASSERT_PATTERN`). This is
narrower than the original WR-05/84-12 proof, which had access to that live Ryuk repro; I did not
attempt to close that gap, only to confirm this change does not regress what the suite already
proves.

## Verification Summary

- `bash -n scripts/ci-classify-backend-failure.sh` — syntax OK after the edit.
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` — **`Results: 23 passed, 0 failed`**
  (unchanged from pre-fix).
- `bash scripts/__tests__/failsafe-binding.test.sh` — **`Results: 33 passed, 0 failed`** (unchanged;
  not touched by this pass, run to confirm no cross-suite regression per the project rules).
- Isolated scratchpad repro (see point 2 above) — old pattern 1 false hit, new pattern 0 hits on a
  fabricated prose line; files deleted immediately after the check.
- `git diff --exit-code -- backend/pom.xml .github/workflows/` — clean.
- `git status --short` — clean working tree after the commit.
- Did not run `ci-wiring.test.sh` (self-runs every DB-free suite, 2+ minutes per project
  instructions) — not required this pass since no suite's assertion count changed (23 and 33 both
  unchanged), so the D-14 README-parity check has nothing new to go red on.
- Did not run `mvn` (backend) or `npm` (frontend) — this fix touched only a bash diagnostic script's
  regex and comments; no application source or README was changed.
- Ran from the main checkout (`workflow.use_worktrees: false`), so these results are reproducible by
  re-running the same commands against the current `main` HEAD.

---

_Fixed: 2026-08-28_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
