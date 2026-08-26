---
phase: 84-failsafe-binding-it-quarantine
verified: 2026-08-26T03:10:59Z
status: gaps_found
score: 3/4 must-haves verified
behavior_unverified: 1
overrides_applied: 0
gaps:
  - truth: "The guard 'can never again silently report a green verify while running zero of them' (ROADMAP Criterion 2 / TEST-08)"
    status: failed
    reason: >
      Two independent, reproduced bypasses leave the deploy gate green while zero ITs run.
      (1) CR-01: relocating the whole <plugin> Failsafe element from <build><plugins> into
      <build><pluginManagement><plugins> — a byte-for-byte reproduction of the original 2026-08-17
      defect shape — leaves all 33 assertions in failsafe-binding.test.sh PASSING while Maven binds
      no Failsafe goal at all. Reproduced independently in this verification (apply-then-revert on
      backend/pom.xml; suite reported "Results: 33 passed, 0 failed" with Failsafe fully unbound).
      (2) CR-02: appending `-DskipITs` to either workflow's `mvn --batch-mode verify` command
      defeats BOTH layers at once — the runtime failIfNoTests guard never fires (Failsafe reports
      "Tests are skipped." and BUILD SUCCESS, per 84-REVIEW.md's captured maven output) AND the
      static guard's CI-invocation assertion (`grep -qF -- "${VERIFY_CMD}"`, an unanchored substring
      match) still passes. Reproduced independently in this verification (edited
      .github/workflows/ci-cloudrun.yml's mvn line to append `-DskipITs`; suite still reported
      "Results: 33 passed, 0 failed" / "FAILSAFE-BINDING PASSED"). Both edits were reverted after
      reproduction; working tree confirmed clean.
    artifacts:
      - path: "scripts/__tests__/failsafe-binding.test.sh"
        issue: "extract_failsafe_block() (lines ~57-59) matches the plugin element anywhere in the file, never checking whether it sits under <build><plugins> vs <build><pluginManagement><plugins>. The CI-invocation assertions (~line 135) use an unanchored grep -qF substring match against VERIFY_CMD, so any skip flag appended to the same line still satisfies the assertion."
    missing:
      - "Scope extract_failsafe_block (or an equivalent extract_build_plugins helper) to the <build><plugins> region only, excluding <pluginManagement>, and assert the plugin lives there (CR-01 fix, detailed with a working awk snippet in 84-REVIEW.md)."
      - "Replace the unanchored VERIFY_CMD substring match with either an exact-line match or an explicit assertion that the job block contains none of skipITs/skipTests/maven.test.skip/failIfNoSpecifiedTests (CR-02 fix, detailed in 84-REVIEW.md)."
      - "Re-run the suite, update its observed assertion count in scripts/__tests__/README.md, and re-run ci-wiring.test.sh's [D-14] reconciliation."
deferred: []
behavior_unverified_items:
  - truth: "The D-03 quarantine ledger (assertion 14 in failsafe-binding.test.sh) rejects a bare/unreasoned @Disabled annotation or one missing a matching todo file"
    test: "Add a synthetic @Disabled IT fixture (empty reason, or a reason with no matching .planning/todos/pending/*ClassName*.md file) and re-run failsafe-binding.test.sh"
    expected: "The suite reports a non-zero offender count and fails on assertion 14, naming the offending class"
    why_human: "Zero *IT.java files are currently @Disabled, so the ledger's while-loop body never executes today — the assertion passes vacuously (IN-01 in 84-REVIEW.md). Presence of the assertion code does not prove its enforcement path actually triggers; no fixture exercises it."
human_verification:
  - test: "Add a synthetic @Disabled IT fixture (empty reason, or a reason with no matching .planning/todos/pending/*ClassName*.md file) and re-run failsafe-binding.test.sh"
    expected: "The suite reports a non-zero offender count and fails on assertion 14, naming the offending class"
    why_human: "Zero *IT.java files are currently @Disabled, so the ledger's while-loop body never executes today — the assertion passes vacuously (IN-01 in 84-REVIEW.md)."
---

# Phase 84: Failsafe Binding & IT Quarantine Verification Report

**Phase Goal:** The seven Testcontainers ITs actually gate a deploy — bound, executed, and each in
a known state — with a guard that can never again silently report a green `verify` while running
zero of them.
**Verified:** 2026-08-26T03:10:59Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criterion) | Status | Evidence |
|---|---|---|---|
| 1 | Failsafe bound; `mvn --batch-mode verify` visibly executes all seven `*IT.java` classes and CI fails when one fails | ✓ VERIFIED | `backend/pom.xml` declares the plugin under `<build><plugins>` with both `integration-test`+`verify` goals bound (confirmed by reading the file). Independently confirmed on a real cold runner — Railway CI/CD run 32923081416, `sha 9d0f41c`: `failsafe:3.5.2:integration-test (default)` executed all seven named ITs, `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`, then `failsafe:verify`, then `BUILD SUCCESS`. 84-01-SUMMARY documents an apply-then-revert injected-failure proof that a failing assertion inside `AggregateStatsControllerIT` reddened the same command. |
| 2 | A `verify` engineered to run zero ITs fails loudly, and the guard **can never again** silently report green while running zero of them | ✗ FAILED | See `gaps` above. Reproduced two independent, unfixed bypasses: (CR-01) relocating the Failsafe `<plugin>` element into `<pluginManagement>` leaves `failsafe-binding.test.sh` fully green (33/33) while Maven binds nothing; (CR-02) appending `-DskipITs` to the workflow's `mvn` line defeats both the runtime `failIfNoTests` guard and the static suite simultaneously, and the suite still reports `FAILSAFE-BINDING PASSED`. Both reproduced live in this verification session (apply-then-revert; working tree confirmed clean afterward, `git diff --exit-code` on both files). |
| 3 | Every one of the seven ITs ended the phase green in CI, zero quarantined; none left unknown | ✓ VERIFIED | CI log (Railway run 32923081416): `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0` across all seven named classes; zero `@Disabled` annotations exist in `backend/src/test` today (confirmed: `grep -rc '@Disabled' backend/src/test` — none found via the ledger's own PASS output). See also the behavior-unverified item below re: whether the enforcement path for a *future* quarantine actually triggers. |
| 4 | Both `test-backend` jobs (`ci-cloudrun.yml`, `ci-railway.yml`) pass end-to-end with Failsafe bound | ✓ VERIFIED | Byte-identity independently confirmed: `diff` of the full `test-backend:` job block (from the job key to `test-frontend:`) between the two workflow files is empty. Railway's `test-backend` was live-dispatched and passed (run 32923081416, 108s). Cloud Run's identical block was not separately dispatched — the 84-04 plan explicitly sanctioned this evidentiary standard ("dispatching either satisfies criterion 4 for the workflow dispatched... one run is defensible evidence for both, since the two jobs are byte-identical") and ROADMAP.md states this caveat transparently rather than overclaiming a Cloud Run dispatch that didn't happen. On the evidence actually collected, this criterion is MET exactly as documented — not overclaimed — but it is evidence-by-equivalence, not two independent green runs. |

**Score:** 3/4 truths verified (1 present, behavior-unverified — see below)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `backend/pom.xml` — bound `maven-failsafe-plugin` execution | Binds `integration-test`+`verify`, `failIfNoTests=true`, `classesDirectory` pointed past the fat jar, no local `<version>` | ✓ VERIFIED (with a real but non-blocking defect) | Present and functionally correct for the current tree. **WR-01 (confirmed):** `spring-boot-starter-parent:3.4.3` already ships a `<pluginManagement>` Failsafe entry with an unnamed `default` execution binding `integration-test`+`verify` and the identical `classesDirectory`. Declaring the plugin bare in `<build><plugins>` is what *activates* that inherited binding — that is this phase's genuinely load-bearing change. The additional named `<execution id="integration-tests">` this phase added is a **duplicate** of the inherited default and is currently deduplicated away by Surefire's config-checksum matching (confirmed in 84-REVIEW.md's captured lifecycle log: `Skipping execution of surefire because it has already been run for this configuration`). It stays inert only while both executions' effective config stays byte-identical — a property nothing guards. **Answering the review's Q3 directly: TEST-07 is genuinely satisfied by this phase's own work** (declaring the plugin + `failIfNoTests` + `classesDirectory` are all this phase's contribution and are load-bearing), but the specific `<execution id="integration-tests">` block is not what is executing the tests today; it is redundant, inert boilerplate that becomes hazardous the moment either execution gains its own `<configuration>`. |
| `scripts/__tests__/failsafe-binding.test.sh` (mode 755) | Static non-vacuity guard; fails loudly if the binding is removed, downgraded, or silently unbound | ⚠️ PRESENT BUT INSUFFICIENT | File exists, is executable, is wired into both workflows' `test-scripts` job under an identical step name, and passes 33/33 today. It correctly catches a *full deletion* of the Failsafe element and a flip of `failIfNoTests` to `false` (both directly asserted). It does **not** catch the two bypasses in the Gaps section — this is the artifact whose entire purpose this phase states as "fails loudly if anyone deletes, weakens, or silently unbinds that fix" (the suite's own header, line 17), and it does not detect either the pluginManagement-relocation unbind or the CI-side skip-flag unbind. |
| `scripts/ci-classify-backend-failure.sh` + `scripts/__tests__/ci-classify-backend-failure.test.sh` (mode 755) | D-06 infrastructure-vs-assertion reporter, six fixtures | ✓ VERIFIED, with correctness caveats (WR-02, WR-03) | Both files exist, are executable, are wired into `test-scripts`, and the local suite reports 16/16. Per 84-REVIEW.md (not independently re-derived here, but consistent with the fixture set on disk): the classifier's `INFRASTRUCTURE`-only verdict is likely unreachable on a real Failsafe log (every real run's summary line satisfies the `assertion` pattern too, producing `MIXED` in practice), and a generic `Status 500` token can misclassify a genuine assertion failure as infrastructure. These are diagnostic-accuracy defects in a reporter (exit code 0 regardless, per design) — they do not gate the deploy, so they do not change this criterion's status, but they undercut D-06's stated purpose of a trustworthy first-look verdict. |
| CI wiring: ryuk-disable env line, classifier step, pipefail | Present exactly once each, in the `test-backend` job of both workflow files | ✓ VERIFIED | Confirmed by direct inspection of both workflow files: `TESTCONTAINERS_RYUK_DISABLED: "true"` appears once in the `test-backend` job of each file; `set -o pipefail` precedes the `mvn ... | tee` pipe; the classifier step is present, guarded by `if: failure() && steps.backend-tests.outcome == 'failure'`, and ordered after the maven step. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `backend/pom.xml` `<build><plugins>` | Maven `integration-test`/`verify` lifecycle | Bound Failsafe execution | ✓ WIRED | Confirmed via CI log naming all seven classes and a non-zero-exit injected-failure proof (84-01-SUMMARY). |
| `failsafe-binding.test.sh` | `backend/pom.xml` | Static assertions over the bound plugin | ⚠️ WIRED BUT LEAKY | Wired and executed on every CI push (`test-scripts` job, both workflows), but its assertions are unanchored to structural position (CR-01) and to exact command text (CR-02) — see Gaps. |
| `failsafe-binding.test.sh` | both workflows' `test-scripts` job | `Run Failsafe-binding tests` step, identical name | ✓ WIRED | Confirmed present in both files; `ci-wiring.test.sh` reports 52/52 passed, which includes its step-name-parity and on-disk-vs-invoked-set checks. |
| `mvn \| tee` exit code | GitHub step outcome | explicit `set -o pipefail` before the pipe | ✓ WIRED | Present in both files; a failed maven build cannot be laundered into a green `tee` exit. |
| Classifier step | tee'd maven log | `if: failure()`, ordered after the maven step | ✓ WIRED | Confirmed by direct inspection of both workflow files. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Static guard rejects a full Failsafe-element deletion | manual apply-then-revert (not re-run this session; already proven in 84-02-SUMMARY and consistent with assertion 2's logic) | not re-run | not re-checked (low risk, straightforward assertion) |
| Static guard rejects `<pluginManagement>` relocation (CR-01) | apply-then-revert against live `backend/pom.xml`; ran `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 33 passed, 0 failed` — did NOT go red | ✗ FAIL (this is the gap) |
| Static guard + runtime guard reject `-DskipITs` (CR-02) | apply-then-revert against `.github/workflows/ci-cloudrun.yml`'s `mvn` line; ran the static suite (maven itself not re-run, per 84-REVIEW.md's already-captured `BUILD SUCCESS` / `Tests are skipped.` output) | `Results: 33 passed, 0 failed` — did NOT go red | ✗ FAIL (this is the gap) |
| `ci-wiring.test.sh` still green after phase's suites joined the set | `bash scripts/__tests__/ci-wiring.test.sh` | `Results: 52 passed, 0 failed` | ✓ PASS |
| `ci-classify-backend-failure.test.sh` fixtures all pass | `bash scripts/__tests__/ci-classify-backend-failure.test.sh` | `Results: 16 passed, 0 failed` | ✓ PASS |
| `doc-links.test.sh` clean after the todo move | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed`, `PASS: all 73 checkable cited paths resolve` | ✓ PASS (scoped to its own SCAN_FILES set — see WR-05 finding below, which it structurally cannot catch) |
| Working tree clean after every reproduction | `git status --short`, `git diff --exit-code` | Only pre-existing untracked `.planning/milestone.lock`; both edited files (`backend/pom.xml`, `ci-cloudrun.yml`) confirmed reverted to byte-identical state | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-07 | 84-01, 84-03, 84-04 | `mvn verify` executes the seven ITs; CI fails when any fails | ✓ SATISFIED | Confirmed on real cold CI run; see Truth 1 and the pom.xml artifact row (WR-01 caveat noted but non-blocking for this requirement's literal text). |
| TEST-08 | 84-02, 84-04 | A zero-IT `verify` fails loudly (non-vacuity guard); "this defect cannot silently return" | ✗ BLOCKED | REQUIREMENTS.md's own wording — "this defect cannot silently return" — is directly falsified by CR-01 and CR-02, both reproduced. Marked `[x]` complete in REQUIREMENTS.md; that mark is not supported by the evidence. |
| TEST-09 | 84-01, 84-02, 84-03, 84-04 | Every IT green or `@Disabled` with a todo naming why; none unknown | ✓ SATISFIED (enforcement path unexercised) | All seven currently green, ledger prints zero unknowns. The *enforcement* mechanism for a future quarantine (assertion 14) has never been exercised against a real `@Disabled` fixture (IN-01) — see behavior-unverified item. |

No orphaned requirements: `grep -n "Phase 84" .planning/REQUIREMENTS.md` returns only TEST-07/08/09, all three of which appear in at least one plan's `requirements:` frontmatter field.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `scripts/__tests__/failsafe-binding.test.sh` | 57-59 (`extract_failsafe_block`), 74-126 | Unanchored plugin-location match (CR-01) | 🛑 Blocker | Guard's entire stated purpose (detect a silent unbind) does not hold. |
| `scripts/__tests__/failsafe-binding.test.sh` | 52, 135 (`VERIFY_CMD` unanchored substring) | Unanchored command-string match (CR-02) | 🛑 Blocker | Any skip flag appended to the `mvn` invocation defeats the guard. |
| `backend/pom.xml:160` | comment | Dangling citation to a moved todo path (`todos/pending/...` — file is now in `todos/completed/`) | ⚠️ Warning | Not caught by `doc-links.test.sh` (file type outside its scan set); a reader following the comment hits "No such file." |
| `scripts/__tests__/failsafe-binding.test.sh:14, 325` | header + failure banner | Same dangling citation, worse at line 325: it is inside the exact failure message a reader sees when the guard trips | ⚠️ Warning | Same class of failure this project's own CLAUDE.md already documents ("commands whose entire purpose is recovery... would have failed with 'No such file' at exactly that moment"). Directly contradicts the 84-04 plan's must-have: "every live doc citing its old path is repointed in the same commit." |
| `backend/pom.xml:180-188` | `<execution id="integration-tests">` | Duplicate Failsafe execution, currently inert via Surefire config-checksum dedup (WR-01) | ⚠️ Warning | Not a present failure, but a landmine: the moment either execution gains an execution-level `<configuration>`, the seven-container suite runs twice (~+140s, doubled flake exposure). |
| `scripts/ci-classify-backend-failure.sh` | 48-67 | `Tests run:.*Errors: [1-9]` pattern matches every real Failsafe summary, making `MIXED` the only reachable verdict on production logs; `Status 500` string can misroute real assertion failures | ⚠️ Warning | Reduces D-06's diagnostic value; does not affect deploy gating (script is a reporter, exit 0 always). |

No `TBD`/`FIXME`/`XXX` markers found in the files this phase modified.

### Human Verification Required

1. **D-03 quarantine ledger enforcement (IN-01)**
   - **Test:** Add a synthetic `@Disabled` IT fixture with either an empty reason or a reason that names no file under `.planning/todos/pending/`, then run `bash scripts/__tests__/failsafe-binding.test.sh`.
   - **Expected:** The suite reports a non-zero offender count and fails assertion 14, naming the offending class.
   - **Why human:** Zero `*IT.java` files are currently `@Disabled`, so this loop body has never executed — its assertion passes today only because there is nothing to check (a vacuous pass), not because it was proven to catch a real offender.

### Gaps Summary

The phase's runtime half works and is independently confirmed on a real cold CI run: Failsafe is
bound, all seven ITs execute and are green, and the pipeline correctly fails when one is made to
fail (84-01's injected-failure proof). That much of the phase goal — "the seven Testcontainers ITs
actually gate a deploy" — is achieved.

The phase's **second half of its own stated goal** — "a guard that can never again silently report
a green `verify` while running zero of them" — is not achieved. This is not a hypothetical concern
raised by the code reviewer and left for a future phase; it is a **reproduced, working bypass** of
the specific artifact (`failsafe-binding.test.sh`) whose sole job is to prevent exactly this
regression, confirmed independently in this verification session by directly reverting-and-reapplying
both defects against the live tree:

- Moving the Failsafe `<plugin>` element into `<pluginManagement>` (the *exact shape* of the original
  2026-08-17 defect) leaves the guard at 33/33 passing while Maven binds nothing.
- Appending `-DskipITs` to either workflow's `mvn` invocation defeats the runtime guard
  (`failIfNoTests` never fires because Failsafe skips before scanning) **and** the static guard
  (unanchored substring match) simultaneously — a single flag away from silently restoring the
  precise condition this phase was created to close.

TEST-08 is marked complete in `.planning/REQUIREMENTS.md` and ROADMAP Criterion 2 is marked **MET**;
neither is supported by the evidence. Both should be reopened. Secondary, lower-severity findings
(WR-01's inert duplicate execution, WR-05's dangling todo citations at `backend/pom.xml:160` and
`failsafe-binding.test.sh:14,325`, and the classifier's diagnostic-accuracy bugs WR-02/WR-03) do not
block the goal on their own but compound the finding that this phase's static/CI-side guarantees are
less complete than the ROADMAP and REQUIREMENTS entries currently claim.

**This looks like unfinished work, not an intentional design tradeoff** — the fixes for both CR-01
and CR-02 are already specified with working code in `84-REVIEW.md` (a scoped `extract_build_plugins`
helper and an anchored/exact-line command assertion, respectively). No override is suggested.

---

_Verified: 2026-08-26T03:10:59Z_
_Verifier: Claude (gsd-verifier)_
