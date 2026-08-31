---
phase: 84-failsafe-binding-it-quarantine
reviewed: 2026-08-26T14:55:00Z
depth: standard
scope: gap-closure review of 9d0f41c..HEAD (plans 84-05..84-08)
files_reviewed: 8
files_reviewed_list:
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/ci-classify-backend-failure.sh
  - scripts/__tests__/ci-classify-backend-failure.test.sh
  - backend/pom.xml
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - scripts/__tests__/README.md
findings:
  critical: 3
  warning: 8
  info: 4
  total: 15
status: issues_found
---

# Phase 84 gap closure: Code Review Report (REVIEW-GAPS)

**Reviewed:** 2026-08-26
**Depth:** standard (with executed mutation probes and one real captured Testcontainers log)
**Files Reviewed:** 8
**Status:** issues_found

## Summary

The gap closure did real work — `strip_xml_comments()`/`extract_build_plugins()`/
`extract_named_step()`/`ledger_offenders()` are genuine improvements over the predecessor, the
fixture harness is properly `mktemp`-scoped with a cleanup trap, and the suites are green
(`failsafe-binding.test.sh` 49/49, `ci-classify-backend-failure.test.sh` 21/21,
`ci-wiring.test.sh` 52/52, README figures match).

It did not close the class of defect it was written to close. The question this review was asked
to answer — *"can these new assertions detect a broken subject, or do they have the same blind spot
in a new place?"* — resolves to **the same blind spot, in a new place**, three times over. All
three are demonstrated below with executed mutations against the live tree (every mutation was
reverted; `git status` is clean apart from the pre-existing untracked `.planning/milestone.lock`).

Headline results:

1. **The classifier gets the answer backwards on every real CI log.** A *genuine* production NPE
   regression classifies as `INFRASTRUCTURE — container/Docker layer failed, NOT a test defect`
   with the advice *"Per D-04: re-run"*, because `INFRA_PATTERN` matches two routine INFO lines that
   a perfectly **healthy** Testcontainers run emits. Proven against a real log captured on this box
   today, not a hand-written fixture.
2. **The CR-01 relocation guard — independently re-verified by the orchestrator as closed — is
   reopened by a single trailing XML comment.** `<pluginManagement> <!-- version pins only -->` and
   the suite reports `49 passed, 0 failed` on a pom whose Failsafe element binds nothing. This is
   *literally* the predecessor's failure mode (prose in an XML comment defeating a structural
   anchor), moved from "a comment elsewhere suppresses the region" to "a comment on the boundary
   tag erases the boundary".
3. **CR-02's anchoring stopped at the head of the maven line.** Appending `|| true` (or `; exit 0`)
   *after* the `tee` launders the exit code so a failed build deploys — and the suite stays 49/49.

CLAUDE.md § Testing & Verification now states (1) and (2) as *closed and proven*, so the
overclaiming this phase exists to end is present in the artifact written to end it.

---

## Critical Issues

### CR-01: The classifier reports a genuine test regression as INFRASTRUCTURE on every real CI log

**File:** `scripts/ci-classify-backend-failure.sh:56` (`INFRA_PATTERN`), consumed at `:68`, `:88-96`

**Issue:** `INFRA_PATTERN` contains the bare alternative `DockerClientProviderStrategy`. That is
not a failure signature — it is the SLF4J **logger name** Testcontainers writes at INFO on every
single run, healthy or not, and it is independent of ryuk (so `TESTCONTAINERS_RYUK_DISABLED=true`
does not suppress it). Captured today from a green local run of `V13BackfillMigrationIT`
(`mvn -B test -Dtest=V13BackfillMigrationIT`, `BUILD SUCCESS`, `Tests run: 1, Failures: 0, Errors: 0`):

```
INFRA_PATTERN hits on a fully GREEN run: 6
  org.testcontainers.dockerclient.DockerClientProviderStrategy -- Loaded ...UnixSocketClientProviderStrategy
  org.testcontainers.dockerclient.DockerClientProviderStrategy -- Found Docker environment with local Unix socket
  tc.testcontainers/ryuk:0.11.0 -- Creating container for image: testcontainers/ryuk:0.11.0      (x3, CI-suppressed)
  org.testcontainers.utility.RyukResourceReaper -- Ryuk started - will monitor and terminate ...  (CI-suppressed)
```

Two of those six survive on CI. `INFRA_HITS >= 2` is therefore an **invariant** of every backend
run that reaches Testcontainers. Consequences, both reproduced by running the real, unmodified
script over that captured log with the ryuk lines stripped to simulate D-05:

- A genuine assertion failure appended → verdict `MIXED — INFRASTRUCTURE first, then assertions
  (a dead daemon cascades; treat the container failure as the root cause)`, with the
  "Per D-04: re-run. Do NOT quarantine" block printed. **The plain `TEST FAILURE` verdict is
  unreachable in production** — the exact WR-02 defect shape, inverted.
- A genuine `NullPointerException` in `PlayerService` appended (`Errors: 1`, no `Failures:`) →
  verdict `INFRASTRUCTURE — container/Docker layer failed, NOT a test defect`,
  `infrastructure signature matches: 2`, `assertion signature matches: 0`, with the *"This is the
  measured flakiness from 84-CONTEXT.md, not a broken test. Per D-04: re-run."* advice. The
  "evidence" printed is the line `Found Docker environment with local Unix socket`.

This is strictly worse than the pre-84-07 state: the classifier does not merely fail to
discriminate, it actively directs an engineer to re-run a deterministic regression. WR-03 removed
the bare `Status 500` alternative for precisely this reason ("a defect a re-run will never fix")
and left three broader always-on tokens in place.

**Fix:** delete the alternatives that match logger names / routine lifecycle chatter and anchor the
remaining ones to failure context, mirroring what WR-03 already did for `Status 500`:

```bash
# DockerClientProviderStrategy and testcontainers/ryuk are logger names / image names emitted on
# EVERY healthy run (measured: 6 hits on a green V13BackfillMigrationIT run). Only the failure
# forms belong here.
readonly INFRA_PATTERN='ContainerLaunchException|Could not start container|Container startup failed|Timed out waiting for container port|dockerjava\.api\.exception|InternalServerErrorException: Status 500|Could not find a valid Docker environment|Could not find a valid Docker environment.*DockerClientProviderStrategy|RetryCountExceededException'
```

Then add a **realism** fixture to `ci-classify-backend-failure.test.sh` that is not hand-written:
prepend the routine Testcontainers INFO preamble (the two `DockerClientProviderStrategy` lines
above) to fixtures f3, f5 and f8 and assert f3 still yields `CLASSIFICATION: TEST FAILURE —`. See
WR-07 — without that, the suite structurally cannot observe this bug.

---

### CR-02: A trailing XML comment on a boundary tag erases the boundary — the CR-01 relocation guard reopens

**File:** `scripts/__tests__/failsafe-binding.test.sh:61-69` (`strip_xml_comments`), consumed by
`extract_build_plugins` at `:77-85`

**Issue:** `strip_xml_comments` handles a same-line comment with `/<!--/ && /-->/ { next }` — it
drops the **entire line**, not just the comment span. Any real XML element sharing a line with a
comment therefore disappears from the comment-stripped view. Because `extract_build_plugins`
detects `<pluginManagement>` as a *whole element line*, a comment on that line makes the region
invisible and its contents are emitted as if they were `<build><plugins>`.

Executed against the live tree (Failsafe relocated into `<build><pluginManagement><plugins>`, i.e.
the exact 2026-08-17 defect shape the orchestrator re-verified as caught at `37 passed, 5 failed`):

```
      <pluginManagement> <!-- version pins only, binds nothing -->
        <plugins>
          <plugin>...maven-failsafe-plugin...</plugin>
        </plugins>
      </pluginManagement>

  ->  Results: 49 passed, 0 failed
      === FAILSAFE-BINDING PASSED ===
```

The same trick defeats the assertion-7 version guard, which is the one place the suite's own header
comment claims scoping matters:

```
        <version>3.5.2</version> <!-- pin locally -->     -> 49 passed, 0 failed  (GREEN)
        <version>3.5.2</version>                          -> FAILED               (correctly RED)
```

Every whole-line-anchored assertion in this file inherits the hole. The suite's header explicitly
identifies "prose inside a comment must never be able to satisfy or defeat a structural match" as
the predecessor's bug; the replacement satisfies half of that sentence (prose can no longer
*satisfy*) and reintroduces the other half (a comment can still *defeat*).

**Fix:** strip the comment *span*, not the line, and re-emit the residue:

```bash
strip_xml_comments() {
  awk '
    {
      # remove all complete <!-- ... --> spans on this line, keeping the surrounding XML
      while (match($0, /<!--[^\0]*?-->/)) { $0 = substr($0,1,RSTART-1) substr($0,RSTART+RLENGTH) }
    }
    /<!--/ { print substr($0, 1, index($0,"<!--")-1); incomment = 1; next }   # opener: keep the head
    incomment && /-->/ {
      $0 = substr($0, index($0,"-->")+3); incomment = 0                       # closer: keep the tail
      print; next
    }
    incomment { next }
    { print }
  ' "$1"
}
```

(awk has no non-greedy `*?`; use a `sub(/<!--.*-->/, "")` loop with an explicit shortest-match
helper, or drop to `sed -E ':a;s/<!--[^>]*-->//g;ta'`, or — cleanest — parse with `xmllint --xpath`
which is present on both macOS and `ubuntu-latest`.) Then add the mutation proof: the relocation
mutation **with** a trailing comment on `<pluginManagement>` must go RED.

---

### CR-03: `|| true` after the tee launders the exit code and the suite stays green

**File:** `scripts/__tests__/failsafe-binding.test.sh:276`
(`grep -qE -- "^[[:space:]]*${VERIFY_CMD} 2>&1 \| tee "`)

**Issue:** CR-02 of the first review was closed by anchoring the *head* of the maven command line so
nothing can be inserted between `verify` and `2>&1`. The tail was left unanchored, and the tail is
where the cheapest un-gating lives. Both executed against the live tree:

```
mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log" || true    -> 49 passed, 0 failed
mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log" ; exit 0   -> 49 passed, 0 failed
```

Either edit makes the `test-backend` step green on a failed build, so `deploy` (which `needs:
test-backend`) proceeds — the same end state as `-DskipITs`, reached by a route the guard cannot
see. The suite's own FAIL text at `:281` claims it detects "a flag was appended to it", which is
only true for appends before the redirect.

**Fix:** anchor both ends of the line, and keep the log path in the pinned literal:

```bash
readonly VERIFY_LINE='mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"'
if grep -qxF -- "          ${VERIFY_LINE}" <<< "${MAVEN_STEP}"; then   # -x: whole line, -F: literal
```

Use `MAVEN_STEP` rather than `JOB` here too (see WR-02), and add a mutation proof for a trailing
`|| true`. Consider additionally asserting the run block contains no `||`, `continue-on-error`, or
`exit 0` after the maven invocation.

---

## Warnings

### WR-01: `grep -cF '<configuration>'` misses the common attributed form

**File:** `scripts/__tests__/failsafe-binding.test.sh:252`

**Issue:** The WR-01 divergence guard — the one assertion protecting the deliberately-retained
duplicate `<execution id="integration-tests">` — is a fixed-string count of `<configuration>`. In
Maven, an execution-level configuration is most often written *with* a merge attribute. Executed:

```xml
<configuration combine.children="append">
  <systemPropertyVariables><foo>bar</foo></systemPropertyVariables>
</configuration>
```
```
-> Results: 49 passed, 0 failed
```

The hazard this assertion exists to catch (checksum divergence → the seven-container suite runs
twice, ~+140s and doubled D-05/D-06 flakiness exposure) is therefore unguarded in its most likely
form.

**Fix:** `grep -cE -- '<configuration[[:space:]>]' <<< "${FS_EXECUTIONS_REGION}"`, and add the
attributed form as a second mutation proof alongside the bare one already recorded in
`84-05-SUMMARY.md` Task 3.

---

### WR-02: `if: failure()` is asserted against the whole job, not the classifier step

**File:** `scripts/__tests__/failsafe-binding.test.sh:554`

**Issue:** IN-05 was closed for `shell: bash` by introducing `extract_named_step` — but the
`failure()` guard immediately below it still greps `${JOB}`. Any step in the job carrying
`if: failure()` satisfies it. Executed (guard removed from the classifier step, added to an
unrelated sibling step):

```
-> Results: 49 passed, 0 failed
```

An unguarded classifier runs on every green build and prints `UNKNOWN` noise; worse, the suite
now certifies a property it no longer checks.

**Fix:** extract the classifier step and scope the assertion to it, exactly as the maven step is
handled:

```bash
CLS_STEP="$(extract_named_step 'Classify backend test failure (infrastructure vs assertion)' <<< "${JOB}")"
# non-vacuity floor on CLS_STEP, then:
grep -qE -- "^[[:space:]]*if:[[:space:]]*failure\(\)" <<< "${CLS_STEP}"
```

Apply the same scoping to the `scripts/ci-classify-backend-failure.sh` path assertion at `:546`.

---

### WR-03: The D-05 assertion label claims more than the assertion proves, and is self-invalidating

**File:** `scripts/__tests__/failsafe-binding.test.sh:495-507`

**Issue:** Two problems in one block.

1. The label reads *"exactly once in the whole file (D-05: only there, never job- or
   workflow-level)"*, but `${JOB}` **is** the whole `test-backend` job block, so a job-level
   `env: TESTCONTAINERS_RYUK_DISABLED: "true"` satisfies both assertions. Executed (moved from step
   env to job env): `Results: 49 passed, 0 failed`. The "never job-level" half of the claim is
   unproven.
2. `RYUK_FILE_TOTAL` greps the **raw** workflow file. The skip-flag assertion 20 lines earlier was
   deliberately given a comment-stripped view because "an unfiltered grep would count that comment
   and make this assertion self-invalidating on a correct file" — the identical hazard applies
   here and was not addressed. The current D-05 comment happens to say "ryuk" rather than the
   variable name; one clarifying edit naming `TESTCONTAINERS_RYUK_DISABLED` turns the guard red on
   a correct file.

**Fix:** scope the presence assertion to the maven step (`MAVEN_STEP`, already extracted) and count
occurrences over a comment-stripped file view:

```bash
grep -qE 'TESTCONTAINERS_RYUK_DISABLED:[[:space:]]*"?true"?' <<< "${MAVEN_STEP}"
WF_NO_COMMENTS="$(grep -vE '^[[:space:]]*#' "${WF}")"
RYUK_FILE_TOTAL="$(grep -c 'TESTCONTAINERS_RYUK_DISABLED' <<< "${WF_NO_COMMENTS}" || true)"
```

---

### WR-04: `ledger_offenders` misses a fully-qualified `@Disabled` and false-flags conditional disables

**File:** `scripts/__tests__/failsafe-binding.test.sh:141` (`grep -m1 '@Disabled'`), `:148` (reason regex)

**Issue:** Probed by sourcing the shipped function directly (lines 133-162) against synthetic files:

| input | result | correct? |
|---|---|---|
| `@org.junit.jupiter.api.Disabled("flaky")` | `SUMMARY candidates=0 offenders=0` | **No — false GREEN.** A real, legal quarantine is invisible to D-03 |
| `@DisabledOnOs(OS.WINDOWS)` | `OFFENDER ...: @Disabled carries no reason string` | No — false RED, that is a conditional, not a quarantine |
| `// @Disabled -- we used to disable this` (a comment) | `OFFENDER ...` | No — false RED on an enabled class |

The first row is the one that matters: D-03's entire purpose is that no IT leaves the gate
unaccounted-for, and the fully-qualified annotation form does exactly that while the ledger reports
`candidates=0` — which the live check then prints as the reassuring *"zero @Disabled ITs on this
tree"* PASS line. The fixture harness added in 84-06 exercises four cases, none of which is a
form-variation case, so it cannot see this.

Secondary: `grep -rlF "${class}" "${todo_dir}"` is an unanchored substring search, so a todo naming
`FooITCase` satisfies the requirement for `FooIT`.

**Fix:** match the annotation on a code line by shape rather than by one literal spelling, and
exclude conditional variants and comments:

```bash
disable_line="$(grep -m1 -E '^[[:space:]]*@(org\.junit\.jupiter\.api\.)?Disabled([[:space:]]*\(|[[:space:]]*$)' "$f" || true)"
```

Add two fixture cases to the harness: the fully-qualified form (must be an offender when unfiled)
and `@DisabledOnOs` (must **not** be a candidate).

---

### WR-05: A genuine test *error* has no assertion signature at all after WR-02's deletion

**File:** `scripts/ci-classify-backend-failure.sh:66` (`ASSERT_PATTERN`), `:124-129` (UNKNOWN prose)

**Issue:** Removing `Tests run:.*Errors: [1-9]` was correct for the cascade problem, but nothing
replaced it for the *legitimate* error family. A test that fails via a thrown exception —
`NullPointerException`, an unexpected `ResponseStatusException`, a Flyway migration error — produces
`Failures: 0, Errors: 1` and no `AssertionError`/`opentest4j`/`expected:...but was:` token. It
matches neither family. On a clean runner that yields `UNKNOWN`, whose prose then names three causes
("compilation, dependency resolution, the runner itself") that exclude the actual one. Combined with
CR-01 it yields the actively wrong `INFRASTRUCTURE` verdict demonstrated above.

**Fix:** add non-cascading error evidence to `ASSERT_PATTERN` — the per-class `<<< ERROR!` marker
paired with an application package, which a container-startup failure does not produce:

```bash
readonly ASSERT_PATTERN='Tests run:.*Failures: [1-9]|AssertionError|org\.opentest4j|ComparisonFailure|expected:.*but was:|<<< ERROR!.*com\.futbold|at com\.futbold\.[a-z]+\.[A-Za-z]+\.'
```

and broaden the UNKNOWN prose to admit "a test error whose exception type is not in the pattern set".

---

### WR-06: CLAUDE.md states two shapes as closed that this review falsified

**File:** `CLAUDE.md:51-53` (relocation shape), `CLAUDE.md:97-103` (classifier reachability)

**Issue:** The rewrite is a genuine improvement — every claim is paired with a `Results: N passed,
M failed` citation, and I verified each cited figure exists in the referenced SUMMARY
(`84-05-SUMMARY.md:180/185/198/203/222/227/240/245`, `84-06-SUMMARY.md:190`,
`84-07-SUMMARY.md:256`, `84-04-SUMMARY.md:106-156`). The defect is not fabricated evidence, it is
**generalisation past the evidence** — the same failure mode the section was rewritten to end:

- `:51` claims the catch covers "The Failsafe `<plugin>` element relocated out of `<build><plugins>`
  into `<build><pluginManagement><plugins>`". The recorded proof covers one *spelling* of that
  relocation; CR-02 shows a one-comment variant of the same shape passes 49/49.
- `:101` claims "that reachability gap is closed and proven with fixture-based reachability and
  discrimination proofs". The complementary gap (TEST FAILURE unreachable) is wide open on any real
  log — CR-01.
- `:96-97` claims a captured log line "**cannot** itself inject a GitHub Actions workflow command".
  `sanitise_evidence` neutralises the leading `::` only; an absolute "cannot" is not what a
  single-`sed` mitigation supports.

Also note (INFO, but load-bearing for the section's framing): the cited cold-runner proof, Railway
run `32923081416`, ran against `9d0f41c` — the commit *before* gap closure. Every workflow, suite
and classifier change described in that section has never executed on a runner.

**Fix:** downgrade each bullet from a shape claim to a spelling claim ("...relocated *without a
same-line comment on the boundary tag*..."), delete the reachability sentence until CR-01 is fixed,
soften "cannot inject" to "the leading-marker form is neutralised", and add a one-line note that the
gap-closure commits post-date run 32923081416.

---

### WR-07: The classifier fixtures cannot observe CR-01 — the fixture-realism lesson was applied to only one side

**File:** `scripts/__tests__/ci-classify-backend-failure.test.sh:69-96` (f1/f2), `:112-124` (f3),
`:141-152` (f5), `:186-197` (f8)

**Issue:** WR-02's correct insight was that a fixture omitting lines every real log carries certifies
behaviour that never occurs. The fix added the reactor-wide `Tests run:` summary line **to the
infrastructure fixtures only**. The assertion-side fixtures (f3, f5, f8) contain no Testcontainers
output at all — no `DockerClientProviderStrategy`, no `Creating container for image`, no
`Ryuk started`. A real `test-backend` log carries that preamble unconditionally. That asymmetry is
exactly why f3 passes while the production path returns MIXED/INFRASTRUCTURE.

**Fix:** define a `TC_PREAMBLE` heredoc holding the two `DockerClientProviderStrategy` lines
captured from a real run and prepend it to f3, f5, f8 and f4. f3 must still assert
`CLASSIFICATION: TEST FAILURE —` and f4 must still assert `CLASSIFICATION: UNKNOWN —`; both go RED
today, which is the point.

---

### WR-08: The README's "Running them" block omits three suites, two added by this phase

**File:** `scripts/__tests__/README.md:266-280`

**Issue:** The runnable command block lists 9 of the 12 suites on disk. Missing:
`failsafe-binding.test.sh`, `ci-classify-backend-failure.test.sh` (both added by Phase 84) and
`doc-links.test.sh`. `ci-wiring.test.sh`'s [D-11] check only requires each filename to appear
*somewhere* in the README, which the prose sections satisfy — so nothing catches this, and a reader
following the README's own "run them all" block silently skips the two suites this phase exists to
add. The surrounding prose at `:281-284` ("Docker is required only for
`db-migration.integration.test.sh`") reinforces the block as an exhaustive list.

**Fix:** add the three missing lines (keeping alphabetical order), and consider extending [D-11] to
assert each filename appears inside the fenced block, not merely in the file.

---

## Info

### IN-01: `extract_failsafe_block` starts at `<artifactId>`, so anything above it is invisible

**File:** `scripts/__tests__/failsafe-binding.test.sh:92-94`

**Issue:** `inblock` is set on the `<artifactId>maven-failsafe-plugin</artifactId>` line. Maven does
not require a fixed child order in a `<plugin>` element, so a `<configuration>` or `<version>`
written *above* `<artifactId>` falls outside `FS_BLOCK` and escapes assertions 5-7 and WR-01's
guard. Lower-likelihood than CR-02 (nobody writes it that way by hand) but it is the same
"structural anchor with an unguarded side" pattern.

**Fix:** start the block at the enclosing `<plugin>` line preceding the artifactId (buffer the last
seen `<plugin>` line index), or move to `xmllint --xpath`.

### IN-02: The skip-flag list does not cover the `-Dit.test=` / `MAVEN_ARGS` route

**File:** `scripts/__tests__/failsafe-binding.test.sh:291`

**Issue:** `-Dit.test=NoSuchClass -DfailIfNoTests=false` is *caught today*, but only incidentally —
by CR-03's head anchor, because the flags sit before `2>&1`. Set through the step's `env:` block as
`MAVEN_ARGS: -Dit.test=None` it evades both the anchor and the flag list. Verified the anchor path:
inserting those flags inline goes RED (`FAILED`), so this is a latent route, not a live hole.

**Fix:** add `it\.test|surefire\.failIfNoSpecifiedTests|failIfNoTests` to the flag alternation and
assert the maven step declares no `MAVEN_ARGS`/`MAVEN_OPTS` override.

### IN-03: `RETRY_HITS` only recognises action-shaped retries

**File:** `scripts/__tests__/failsafe-binding.test.sh:574`

**Issue:** The pattern matches `uses:.*retry`, `nick-fields/retry`, `continue-on-error`. A
hand-rolled `for i in 1 2 3; do mvn ... && break; done` in the run block — the most likely way this
would actually get added under CI pressure — is not detected, while the assertion label states
"attaches NO retry mechanism". Same overclaim shape as WR-03.

**Fix:** add `for .*mvn|until mvn|&& break|retry` over the extracted `MAVEN_STEP` run block.

### IN-04: `extract_named_step` terminates on any trimmed line starting with `- `

**File:** `scripts/__tests__/failsafe-binding.test.sh:108-119`

**Issue:** Step-boundary detection ignores indentation, so a shell line inside the `run: |` block
that begins with `- ` (a heredoc bullet, a `printf` continuation) would truncate the extracted step
and silently vacate the `shell: bash` / `pipefail` assertions below it. Not reachable on the current
workflow text — probed with an injected line and the suite stayed correct — so this is a latent
fragility, not a live defect.

**Fix:** capture the step's indentation from the `- name:` line and require the terminator to match
that exact column.

---

## Verification notes

- All mutations were applied to the live tree and reverted with `git checkout --`; the working tree
  is clean apart from the pre-existing untracked `.planning/milestone.lock` (an orchestrator session
  lock, not created by this review).
- The captured Testcontainers log came from `cd backend && mvn -B test -Dtest=V13BackfillMigrationIT`
  against local Docker (`BUILD SUCCESS`, 5.7s); it lives in the session scratchpad, not the repo.
- Baselines confirmed green before and after every probe: `failsafe-binding.test.sh` 49/49,
  `ci-classify-backend-failure.test.sh` 21/21, `ci-wiring.test.sh` 52/52.
- CR-01's original closure (relocation → `37 passed, 5 failed`) was treated as confirmed per the
  review brief; CR-02 above does not contradict that result, it shows the mutation was tested in
  only one spelling.

---

_Reviewed: 2026-08-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard + executed mutation probes_
