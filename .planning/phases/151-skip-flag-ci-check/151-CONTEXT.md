# Phase 151: Skip-Flag CI Check - Context

**Gathered:** 2026-12-20
**Status:** Ready for planning

<domain>
## Phase Boundary

CI's `test-backend` job, in both `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`,
fails with a message naming the file and the flag when `backend/.mvn/maven.config` (or `backend/.mvn/jvm.config`,
D-05) carries a test-skipping flag. It is unchanged when the file is absent or flag-free. One regression test
proves the check. CLAUDE.md's cannot-cover item 4 is retired and IN-03 reads closed in the live docs (TEST-31).

Calibration bounds this phase (CLAUDE.md rules 2(a) and 5): one check and one regression test, no other new test
or guard suite, no corpus id, no checker for the checker. Outside contributors are the new reason the check
clears rule 1 (ROADMAP Phase 151 note).

Not in this phase: `SECURITY.md` and the README (Phase 152), repo settings and the visibility flip (Phase 153).

</domain>

<decisions>
## Implementation Decisions

### Where the check lives
- **D-01:** The check is a new script, `scripts/ci-check-maven-config.sh`, with the same shape as
  `scripts/ci-verify-backend-origin.sh`: fail-closed, explicit exit codes, a header comment saying why it exists.
  It runs as a new step in the `test-backend` job of both workflows, placed right after `actions/checkout` and
  before `Set up JDK 21`, so a skip flag fails the job before any build work. `test-backend` defaults to
  `working-directory: backend`, so the step either sets `working-directory: ${{ github.workspace }}` (as the
  classifier step does) or calls the script by a path relative to `backend/`. The planner picks one, and both
  workflows use the identical step.
- **D-02:** The maven step (`Run backend unit + Testcontainers ITs`) is not touched. Its `run:` body stays the
  two lines `ALLOWED_RUN_BODY` pins in `scripts/__tests__/failsafe-binding.test.sh`.
- **D-03:** `failsafe-binding.test.sh` gets no new rule and no corpus id, and `ci-wiring.test.sh`'s D-13 block is
  not extended to pin the new step. Rule 5: removing the step takes a deliberate workflow edit (rule 1). The only
  obligation on `failsafe-binding.test.sh` is SC3: it must stay green on the commit that changes the workflows.
  A new step trips none of its rules (`WF-RUN-BODY`, `WF-ENV-CLOSED` and the classifier rules are scoped to named
  steps, and `WF-RETRY` looks for retry-shaped actions and `continue-on-error`, neither of which the new step has).
  The planner confirms this by running the suite, not by assuming it.

### What counts as a skip flag
- **D-04:** The check matches by shape, not by a list of spellings, in the style of `POM-SKIP-PROPERTY`. A file is
  red when its content contains any of the following:
  - the substring `skip` in any capitalisation;
  - `failIfNoSpecifiedTests`;
  - a test selector, `-Dtest=` or `-Dit.test=`.
  False rejects are accepted: a harmless `-Dcheckstyle.skip` also reds, because a false reject beats a false
  accept on this gate.
- **D-05:** The check reads both `backend/.mvn/maven.config` and `backend/.mvn/jvm.config`, with the same pattern.
  A `-DskipTests=true` in `jvm.config` becomes a system property on Maven's JVM and reaches Surefire and Failsafe
  the same way, so it's the same accident. This is one check over two filenames, not a second guard. If a file is
  absent, that file passes. A file that is present but flag-free (for example `-T 1C`) passes. The whole content
  is read and no comment lines are stripped: maven.config has no comment syntax to trust.
- **D-06:** On a match the script exits non-zero and prints one line per offending file, naming the file path
  and the matched flag text. That is what SC1 requires ("a message naming the file and the flag"). On a pass it
  prints one line saying which files were read and that each was absent or clean, so a green run is not silent.

### Regression test
- **D-07:** One new suite, `scripts/__tests__/ci-check-maven-config.test.sh`, runs the shipped script against
  `mktemp` fixture directories, never committed ones:
  - red on a `maven.config` carrying `-DskipTests`;
  - red on a `jvm.config` carrying a skip flag;
  - green on an absent `.mvn/` config;
  - green on a flag-free `maven.config`;
  - green on the committed repo state.
  Each red case asserts that the message names the file and the flag. The suite is wired into the
  `test-scripts` job of both workflows, which `ci-wiring.test.sh` requires anyway. It is red-checked against the
  pre-change state (the suite run before the script exists, or against a copy with the check removed, must
  fail), and the red output is recorded in the SUMMARY. No other test or guard is added (SC2).

### Proving it in CI, and the Railway copy
- **D-08:** The Railway copy is proved at verification time, not by a committed guard. A one-off `yq` read shows
  that `ci-railway.yml`'s `test-backend` has the same check step, with the same `run:` text as Cloud Run's, and
  that it comes before the maven step. The output is recorded in VERIFICATION.md. The script's behavior is proved
  once (the regression test plus the Cloud Run dispatch), since both workflows call the same file. Railway is not
  dispatched: it is paused, and its deploy job would fail against the torn-down project.
- **D-09:** No deliberately red CI run. The local regression test proves the red path, and its red-check proves
  the test bites. The live proof is the green path: after the push, a `Cloud Run CI/CD` run dispatched on that
  commit is green through `test-backend` (SC3). The push and dispatch happen from the interactive session, as in
  Phase 146, because `workflow_dispatch` runs the remote workflow file.

### Retiring IN-03 in the docs
- **D-10:** CLAUDE.md cannot-cover item 4 (the `maven.config` entry) is deleted from the "What this guard
  structurally cannot cover" list, which keeps items 1–3 and stays a list of permanent gaps. One sentence is
  added to the Testing & Verification section saying that `test-backend` in both workflows fails on a
  skip-shaped flag in `backend/.mvn/maven.config` or `jvm.config`, and naming `scripts/ci-check-maven-config.sh`
  and its test. Run `bash scripts/__tests__/doc-links.test.sh` after the edit.
- **D-11:** Live `.planning/PROJECT.md` is updated:
  - the line saying IN-03 "is a named residual" (around line 115) reads closed in Phase 151;
  - the Active item "CI fails on a test-skipping flag in `backend/.mvn/maven.config` (IN-03)" moves to Validated
    at phase close.
  Historical records are not edited: `.planning/MILESTONES.md`'s v6.6 known-gaps line,
  `.planning/milestones/v6.6-MILESTONE-AUDIT.md` and
  `.planning/milestones/v6.6-phases/146-maven-wrapper/146-REVIEW-DISPOSITION.md`. They narrate what was true then,
  and the v7.0 MILESTONES entry written at close records the closure.

### Claude's Discretion
- The exact script name and step name, as long as both workflows match.
- How the script takes its target directory. A directory argument defaulting to `backend/.mvn` lets the test
  point it at fixtures.
- The exact message wording within D-06.
- Whether the maven step's existing comment ("No test-skipping flag ... may be appended to this command") gets a
  pointer to the new step. A comment-only edit is allowed, since `WF-RUN-BODY` strips comments, but the suite
  must still be run.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement and scope
- `.planning/ROADMAP.md` § "Phase 151: Skip-Flag CI Check": goal, SC1–SC4, and the calibration note.
- `.planning/REQUIREMENTS.md`: TEST-31.
- `CLAUDE.md` § "Calibration — read before adding any test, guard, or hardening round": rules 1, 2(a) and 5 bound this phase.

### The residual being closed
- `.planning/milestones/v6.6-phases/146-maven-wrapper/146-REVIEW.md` § IN-03: the original finding (Maven 3.9 reads `.mvn/maven.config` as default CLI args).
- `.planning/milestones/v6.6-phases/146-maven-wrapper/146-REVIEW-DISPOSITION.md`: IN-03 as a named residual (history, not to be edited).
- `CLAUDE.md` § "What this guard structurally cannot cover", item 4: the entry D-10 deletes.

### CI and guard files
- `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`: the `test-backend` and `test-scripts` jobs.
- `scripts/__tests__/failsafe-binding.test.sh`: `workflow_gate_offenders`, `ALLOWED_RUN_BODY` and `WF-SKIP-FLAG` (whose pattern D-04 deliberately broadens). It must stay green (SC3).
- `scripts/__tests__/ci-wiring.test.sh`: requires every `scripts/__tests__/*.test.sh` to be invoked in both workflows.
- `scripts/ci-verify-backend-origin.sh` and `scripts/__tests__/ci-verify-backend-origin.test.sh`: the analog for script shape and test shape.
- `scripts/__tests__/_helpers.sh`: shared test helpers.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/ci-verify-backend-origin.sh`: a fail-closed CI gate script with a "why this exists" header. Copy the shape.
- `scripts/__tests__/_helpers.sh`: the assertion helpers every suite sources.
- The `POM-SKIP-PROPERTY` rule in `failsafe-binding.test.sh`: the precedent for matching on the `skip` shape rather than on spellings.

### Established Patterns
- `test-backend` runs with `defaults.run.working-directory: backend`. The classifier step overrides it with `working-directory: ${{ github.workspace }}` to reach `scripts/`.
- Both workflows carry identical `test-backend` and `test-scripts` job sets, and `deploy` needs all four test jobs.
- Test fixtures are `mktemp` copies, never committed files (D-08 style in `failsafe-binding`).

### Integration Points
- A new step in `test-backend` in both workflows, before `Set up JDK 21`.
- A new `Run ... tests` step in `test-scripts` in both workflows.
- Today `backend/.mvn/` holds only `wrapper/maven-wrapper.properties`, so in the committed state both config files are absent.

</code_context>

<specifics>
## Specific Ideas

- The failure message must name the file and the flag (SC1), for example `backend/.mvn/maven.config: -DskipTests`.
- The red-check output goes in the plan SUMMARY, per the project's "red-check every regression test" practice.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope. The todo matches (`gsd-core milestone_name` monitor,
make-repo-public, Postgres 18 revisit) were keyword noise, not related to this phase, and were not folded.

</deferred>

---

*Phase: 151-skip-flag-ci-check*
*Context gathered: 2026-12-20*
