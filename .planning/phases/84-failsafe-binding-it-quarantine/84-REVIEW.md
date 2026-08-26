---
phase: 84-failsafe-binding-it-quarantine
reviewed: 2026-08-26T03:04:12Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - backend/pom.xml
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-classify-backend-failure.test.sh
  - scripts/__tests__/ci-wiring.test.sh
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/ci-classify-backend-failure.sh
findings:
  critical: 2
  warning: 7
  info: 6
  total: 15
status: issues_found
---

# Phase 84: Code Review Report

**Reviewed:** 2026-08-26T03:04:12Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

The runtime half of this phase works: `mvn --batch-mode verify` now genuinely executes all seven
Testcontainers ITs. I confirmed that by running it (`Tests run: 62, Failures: 0, Errors: 0` under
`failsafe:3.5.2:integration-test (default)`), and the four suites in scope are green locally
(failsafe-binding 33/33, ci-classify 16/16, ci-wiring 52/52, doc-links 6/6).

The **static guard half does not hold up**. `failsafe-binding.test.sh` is the phase's primary
deliverable — it exists solely to prevent the seven ITs from silently ceasing to gate a deploy —
and I found two bypasses that leave it fully green while zero ITs run. Both are demonstrated, not
theorised:

1. Relocating the `<plugin>` element from `<build><plugins>` into `<build><pluginManagement>`
   satisfies all six binding-integrity assertions. That is the *exact* shape of the original defect
   (a pluginManagement entry that pins a version and never binds a goal).
2. `mvn --batch-mode verify -DskipITs` passes the workflow assertion (unanchored `grep -qF`) and
   yields `BUILD SUCCESS` with `Tests are skipped.` on every Failsafe execution — `failIfNoTests`
   never fires.

On the specific `pom.xml` question raised in the brief: the duplicate Failsafe execution is **real
but currently inert**, and for a reason nobody documented. `spring-boot-starter-parent:3.4.3` already
ships a `<pluginManagement>` Failsafe entry with an unnamed (`default`) execution binding
`integration-test` + `verify` *and* `classesDirectory=${project.build.outputDirectory}`
(`~/.m2/.../spring-boot-starter-parent-3.4.3.pom:95-107`). Phase 84's contribution that actually
mattered was moving the plugin into `<build><plugins>` and adding `failIfNoTests`; the explicit
`<id>integration-tests</id>` execution and the `classesDirectory` line are both re-statements of the
parent. The second execution is skipped by Surefire's config-checksum dedup — the log line is
`[INFO] Skipping execution of surefire because it has already been run for this configuration`. It
stays inert only while both executions' effective configuration is byte-identical, which is a
property no test or comment guards. See WR-01.

Nothing here is a security vulnerability in the app; the classifier handles untrusted-ish log input
safely (quoted, no eval, no interpolation into commands). The defects are gate-integrity and
diagnostic-accuracy defects.

## Critical Issues

### CR-01: The Failsafe binding guard passes on a pom where Failsafe is unbound

**File:** `scripts/__tests__/failsafe-binding.test.sh:57-59, 74-126`
**Issue:** `extract_failsafe_block()` matches `<artifactId>maven-failsafe-plugin</artifactId>`
anywhere in the file and `FS_DECL_COUNT` counts occurrences file-wide. Neither the block extractor
nor any of the six binding-integrity assertions checks *where* the plugin element sits. Move the
whole element from `<build><plugins>` into `<build><pluginManagement><plugins>` and every assertion
still passes — while Maven binds no Failsafe goal at all and `mvn verify` runs zero ITs. That is a
byte-for-byte reproduction of the original 2026-08-17 defect ("the effective POM inherits Failsafe
from `spring-boot-starter-parent` only inside `<pluginManagement>` — a version pin, never bound to
the lifecycle").

Proven by running the suite's own extractor and predicates against a relocated copy of the pom:

```
decl_count=1
goal integration-test: PASS
goal verify: PASS
failIfNoTests: PASS
classesDirectory: PASS
version_count=0
```

A guard whose stated purpose is "fails loudly if anyone deletes, weakens, or **silently unbinds**
that fix" (header, line 17) does not detect the silent unbind.

**Fix:** assert on structural position, not just presence. Extract the `<build><plugins>` region
first, then scope the Failsafe block to it:

```bash
# Only the <build><plugins> region — NOT <pluginManagement>. A Failsafe element that lives
# under pluginManagement pins a version and binds nothing; that IS the original defect.
extract_build_plugins() {
  awk '
    /^  <build>/            { inbuild=1 }
    inbuild && /<pluginManagement>/ { inpm=1 }
    inbuild && /<\/pluginManagement>/ { inpm=0; next }
    inbuild && !inpm        { print }
    /^  <\/build>/          { exit }
  ' "${POM}"
}

BUILD_PLUGINS="$(extract_build_plugins)"
if grep -qF -- '<artifactId>maven-failsafe-plugin</artifactId>' <<< "${BUILD_PLUGINS}"; then
  echo "  PASS: [binding] Failsafe is declared under <build><plugins> (lifecycle-bound), not pluginManagement"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] Failsafe is NOT under <build><plugins> — a pluginManagement-only entry"
  echo "        pins a version and binds NOTHING. This is the original defect's exact shape."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
```

Then feed `extract_failsafe_block` from `${BUILD_PLUGINS}` rather than from `${POM}`, and update the
README's `**33 assertions.**` figure plus `ci-wiring.test.sh`'s D-14 parity in the same commit.

### CR-02: `-DskipITs` disables the entire deploy gate with the guard still green

**File:** `scripts/__tests__/failsafe-binding.test.sh:52, 135-143`
**Issue:** The CI-invocation assertion is `grep -qF -- "mvn --batch-mode verify"` against the
extracted job block — an unanchored substring test. Appending any skip flag to the workflow command
keeps the substring intact and keeps the assertion green, while the gate stops existing. Verified
against the real build:

```
$ mvn -B -o verify -DskipITs ...
[INFO] --- failsafe:3.5.2:integration-test (default) @ futbold ---
[INFO] Tests are skipped.
[INFO] --- failsafe:3.5.2:integration-test (integration-tests) @ futbold ---
[INFO] Tests are skipped.
[INFO] --- failsafe:3.5.2:verify (default) @ futbold ---
[INFO] Tests are skipped.
[INFO] BUILD SUCCESS
```

`failIfNoTests=true` — the phase's stated "non-vacuity guarantee at the build level" — does not fire,
because `skipITs` short-circuits before the scan. The same applies to `-DskipTests`,
`-Dmaven.test.skip=true` and `-Dit.test=<nothing>` with `-Dfailsafe.failIfNoSpecifiedTests=false`.
This is one flag away from restoring the exact condition the phase closed, and the guard would report
`=== FAILSAFE-BINDING PASSED ===` throughout.

**Fix:** assert the *whole* maven command line, and assert the absence of skip flags in the job block:

```bash
# Exact line, not a substring: `mvn --batch-mode verify -DskipITs` contains VERIFY_CMD and would
# otherwise pass while skipping every IT (proven: BUILD SUCCESS, "Tests are skipped." x4).
if grep -qE "^[[:space:]]*${VERIFY_CMD} 2>&1 \| tee " <<< "${JOB}"; then ... fi

SKIP_FLAGS="$(grep -cE 'skipITs|skipTests|maven\.test\.skip|failIfNoSpecifiedTests' <<< "${JOB}" || true)"
assert_eq "[ci] ${WF} test-backend passes NO test-skipping flag to maven (any one of these silently un-gates the seven ITs)" \
  "0" "${SKIP_FLAGS}"
```

## Warnings

### WR-01: Duplicate Failsafe execution — inert today, doubles a flaky 140s IT suite tomorrow

**File:** `backend/pom.xml:164-188`
**Issue:** `spring-boot-starter-parent:3.4.3` already declares Failsafe in `<pluginManagement>` with
an unnamed execution binding both `integration-test` and `verify`, plus the identical
`classesDirectory` override. Declaring a second execution (`<id>integration-tests</id>`) with the
same two goals therefore binds each goal twice. Confirmed on the real lifecycle:

```
[INFO] --- failsafe:3.5.2:integration-test (default) @ futbold ---
[INFO] --- failsafe:3.5.2:integration-test (integration-tests) @ futbold ---
[INFO] --- failsafe:3.5.2:verify (default) @ futbold ---
[INFO] --- failsafe:3.5.2:verify (integration-tests) @ futbold ---
```

The seven ITs do **not** run twice today, but only because of an undocumented Surefire behaviour:

```
[INFO] --- failsafe:3.5.2:integration-test (integration-tests) @ futbold ---
[INFO] Skipping execution of surefire because it has already been run for this configuration
```

`AbstractSurefireMojo.hasExecutedBefore()` dedups on a checksum of the *effective configuration*. The
checksums match only because neither execution carries execution-level `<configuration>`. The moment
anyone adds one — an `<includes>`, a `<groups>`, a `<systemPropertyVariables>` for one execution, all
routine edits — the checksums diverge and the full seven-container Testcontainers suite runs twice:
roughly +140s on CI and a doubled exposure to precisely the container-startup flakiness D-05/D-06
exist to manage. Nothing in `failsafe-binding.test.sh` detects that, and its assertions at lines
82-100 actively *require* the redundant execution to be present, so the correct minimal fix (delete
the execution, keep only `<failIfNoTests>`) would turn the guard red.

Two documentation consequences follow from the same root:
- `backend/pom.xml:171-175` explains `classesDirectory` as this phase's fix for the fat-jar problem.
  It is a verbatim copy of the parent's own value; deleting it changes nothing.
- `CLAUDE.md` ("`backend/pom.xml` now binds the Failsafe plugin to both the `integration-test` and
  `verify` goals") credits the local execution with a binding that comes from the inherited one — the
  local execution is deduped away on every run.

Note the brief's inverse concern is unfounded: because the local execution exists, a future Spring
Boot bump that removed the parent's `default` execution would *not* silently drop the ITs. The
redundancy is protective on that axis and hazardous on the config-divergence axis.

**Fix:** drop the redundant execution and the redundant `classesDirectory`, keeping the plugin
declaration (which is the load-bearing part) plus the one setting the parent does not provide:

```xml
<!-- The parent's <pluginManagement> already binds integration-test+verify (execution id
     "default") and already sets classesDirectory past the repackaged fat jar. Declaring the
     plugin HERE is what activates that binding; adding a second execution only creates a
     duplicate that Surefire dedups by config checksum — and that stops deduping the moment
     either execution gains execution-level <configuration>. -->
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-failsafe-plugin</artifactId>
  <configuration>
    <failIfNoTests>true</failIfNoTests>
  </configuration>
</plugin>
```

If the explicit execution is kept deliberately as insurance against a parent change, say so in the
comment and add a guard asserting the effective lifecycle contains exactly one
`integration-test` execution that actually runs (parse `mvn -o verify -DskipITs` output offline in a
separate, non-DB-free suite — not in `failsafe-binding.test.sh`, whose no-maven constraint is sound).

### WR-02: The plain `INFRASTRUCTURE` verdict is unreachable on real logs, and the fixtures cannot tell

**File:** `scripts/ci-classify-backend-failure.sh:48-67`, `scripts/__tests__/ci-classify-backend-failure.test.sh:52-79`
**Issue:** `ASSERT_PATTERN` includes `Tests run:.*Errors: [1-9]`. Every real Failsafe run — including
a pure container-infrastructure failure — emits per-class and summary lines of the form
`[ERROR] Tests run: 11, Failures: 0, Errors: 11, Skipped: 0`. So on production output both families
always match and the verdict is always `MIXED`, never `INFRASTRUCTURE`. Reproduced on a realistic
version of the same measured ryuk shape:

```
BACKEND FAILURE CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions ...
  infrastructure signature matches: 2
  assertion signature matches:      2
```

Fixtures 1 and 2 reach `INFRASTRUCTURE` only because they omit the Failsafe summary lines that a real
log always carries — which undercuts the suite header's claim that they "encode failure shapes
MEASURED on 2026-08-24 ... not invented strings."

Worse, the two assertions that are supposed to pin this cannot distinguish the verdicts at all:
`assert_contains "... INFRASTRUCTURE" "${OUT}"` uses `grep -qF`, and the MIXED banner string
literally contains the substring `INFRASTRUCTURE`. Fixtures 1 and 2 would pass unchanged if the
classifier only ever emitted MIXED.

**Fix:** make the fixtures faithful and the assertions discriminating.

```bash
# f1/f2 fixtures: add the summary line every real Failsafe run emits
echo '[ERROR] Tests run: 62, Failures: 0, Errors: 62, Skipped: 0' >> "${WORK}/f1-ryuk.log"

# assert on the whole verdict line, not a substring shared with the MIXED banner
assert_contains "[f1] ... classified INFRASTRUCTURE (not MIXED)" \
  "CLASSIFICATION: INFRASTRUCTURE —" "${OUT}"
```

and in the classifier, stop letting cascaded errors count as assertion evidence — require a non-zero
`Failures:` count, which container startup never produces:

```bash
readonly ASSERT_PATTERN='Tests run:.*Failures: [1-9]|AssertionError|org\.opentest4j|ComparisonFailure|expected:.*but was:'
```

### WR-03: `Status 500` in the infrastructure pattern misroutes real test failures to "re-run"

**File:** `scripts/ci-classify-backend-failure.sh:48`
**Issue:** `Status 500` is an unanchored, generic string sitting alongside precise docker-java
signatures. The backend throws `INTERNAL_SERVER_ERROR` in five places
(`R2StorageService.java:44,46`, `LocalStorageService.java:33`, `PlayerService.java:109`, …), so a
genuine assertion failure whose log mentions a 500 gets classified as infrastructure. Reproduced:

```
$ printf 'Status 500 returned by GlobalExceptionHandler\n[ERROR] Tests run: 4, Failures: 1, Errors: 0\norg.opentest4j.AssertionFailedError\n' > fp.log
$ bash scripts/ci-classify-backend-failure.sh fp.log
 BACKEND FAILURE CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions ...
```

The banner then prints "Per D-04: re-run. Do NOT quarantine an IT for a container-startup failure."
for a defect a re-run will never fix — the opposite of the diagnosis this script exists to provide.

**Fix:** anchor the token to the docker-java context it was measured in (the fixture itself carries
the colon form):

```bash
readonly INFRA_PATTERN='ContainerLaunchException|Could not start container|Container startup failed|Timed out waiting for container port|RyukResourceReaper|testcontainers/ryuk|dockerjava\.api\.exception|InternalServerErrorException: Status 500|Could not find a valid Docker environment|DockerClientProviderStrategy'
```

### WR-04: Test suite runs the subject under the developer's login shell, not bash

**File:** `scripts/__tests__/ci-classify-backend-failure.test.sh:46, 130`
**Issue:** `OUT="$("${SHELL:-bash}" "${SUBJECT}" "$1" 2>&1)"`. `$SHELL` is the user's *login* shell,
not the interpreter running the suite. On this box `SHELL=/bin/zsh`, so the suite that advertises
"invokes the REAL, UNMODIFIED script" is actually running a `#!/usr/bin/env bash` script under zsh,
ignoring its shebang; on a GitHub runner it runs under bash. Local and CI therefore exercise different
interpreters, and a developer whose login shell is fish or csh gets a suite that cannot run at all —
which then cascades into `ci-wiring.test.sh`'s D-14 parity check as a spurious count mismatch. Every
other suite in this directory uses plain `bash "${SUBJECT}"`
(`seed-demo.test.sh:41`, `db-import-local.test.sh:21`, `deploy-cloudrun-resolution.test.sh:115`,
`ci-verify-backend-origin.test.sh:173`, `csv-cleanup.test.sh:21`).

**Fix:**

```bash
OUT="$(bash "${SUBJECT}" "$1" 2>&1)"
...
NOARG_OUT="$(bash "${SUBJECT}" 2>&1)"; NOARG_RC=$?
```

### WR-05: Three citations point at a todo path that this phase deleted

**File:** `backend/pom.xml:160`, `scripts/__tests__/failsafe-binding.test.sh:14`, `scripts/__tests__/failsafe-binding.test.sh:325`
**Issue:** The phase moved the todo to `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`
and correctly repointed `CLAUDE.md`, but three references to the old `todos/pending/…` path survive.
`doc-links.test.sh` only scans `CLAUDE.md`, `README.md`, `docs/*.md` and a few `.planning` globs
(lines 104-111) — never `.xml` or `.sh` — so nothing catches it, and the phase's own verification
step only grepped `CLAUDE.md`, `STATE.md`, `ROADMAP.md`, `quick/*.md` and `todos/pending/*.md`
(`84-04-PLAN.md:298`).

Line 325 is the worst instance: it is the failure banner printed at the exact moment a reader needs
the history, and it hands them a path that no longer exists — the same failure this project already
recorded in `CLAUDE.md`'s doc-link-gate note ("commands whose entire purpose is recovery … would have
failed with 'No such file' at exactly that moment").

**Fix:** repoint all three to `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`.
Note this does **not** apply to `failsafe-binding.test.sh:204`, which greps `todos/pending/` as the
D-03 ledger's live policy directory and is correct as written.

### WR-06: Corrupted `Run:` block in the README, filed under the wrong suite

**File:** `scripts/__tests__/README.md:46-49`
**Issue:** The `ci-verify-backend-origin.test.sh` section's run command was replaced by a three-line
single-backtick code span that lists two unrelated suites:

```
Run: `bash scripts/__tests__/failsafe-binding.test.sh
bash scripts/__tests__/ci-classify-backend-failure.test.sh
bash scripts/__tests__/ci-verify-backend-origin.test.sh`
```

A single-backtick span cannot cross a line break in CommonMark, so this renders with literal
backticks. It reads as "these are the commands for the backend-origin suite," which is false; the two
new suites already have correct `Run:` lines in their own sections (lines 152, 171). No test catches
it — `ci-wiring.test.sh`'s D-11 only greps for filenames and D-14 only parses `**N assertions.**`.

**Fix:** restore the original single line and delete the two stray commands:

```markdown
**29 assertions.**
Run: `bash scripts/__tests__/ci-verify-backend-origin.test.sh`
```

### WR-07: `test-backend` job has no `permissions:` block

**File:** `.github/workflows/ci-cloudrun.yml:7-44`, `.github/workflows/ci-railway.yml:7-44`
**Issue:** `test-scripts` in both workflows declares `permissions: contents: read`; `test-backend`
declares none and inherits the repository default `GITHUB_TOKEN` scope, which can be read/write on
repos that have not opted into the restricted default. This phase materially expanded what runs in
that job — it now pulls and runs Docker images (`postgres:16`, and previously `testcontainers/ryuk`)
with that ambient token present in the environment. Least privilege should be explicit on the job
that runs the most third-party code.

**Fix:**

```yaml
  test-backend:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    defaults:
      run:
        working-directory: backend
```

## Info

### IN-01: The D-03 quarantine-ledger assertion is vacuous and has no non-vacuity floor

**File:** `scripts/__tests__/failsafe-binding.test.sh:187-211`
**Issue:** With zero `@Disabled` ITs on disk the `while` loop body never executes, so
`assert_eq "…D-03 ledger…" "0" "${OFFENDERS}"` passes without evaluating anything. The suite adds an
explicit non-vacuity floor for the IT walk 20 lines above (`IT_COUNT >= 1`) but not here, and the
README describes the check as if it were active. The ledger logic has therefore never been exercised.
**Fix:** either add a self-test that runs the ledger over a synthetic `@Disabled` fixture in a temp
dir, or state the vacuity explicitly in the PASS message (`(0 @Disabled ITs on disk — nothing to
check)`) so a reader is not misled.

### IN-02: Unused variable `NOARG_OUT`

**File:** `scripts/__tests__/ci-classify-backend-failure.test.sh:130`
**Issue:** `NOARG_OUT` is assigned and never read; only `NOARG_RC` is asserted. Shellcheck SC2034.
**Fix:** assert on it too (`assert_contains "[f6] the no-arg form prints a usage line" "usage:" "${NOARG_OUT}"`)
— which also covers the usage text — or drop the variable.

### IN-03: New README section filed out of order

**File:** `scripts/__tests__/README.md:155`
**Issue:** Sections run roughly alphabetically (`ci-wiring`, `ci-verify-backend-origin`,
`confirm-target`, `csv-cleanup`, `db-*`, `deploy-*`, `doc-links`), but
`ci-classify-backend-failure.test.sh` was appended after `doc-links.test.sh` instead of beside the
other `ci-*` entries. **Fix:** move it above `confirm-target.test.sh`.

### IN-04: Raw log lines echoed into CI step output

**File:** `scripts/ci-classify-backend-failure.sh:80, 89`
**Issue:** Up to five matched log lines are printed verbatim into the GitHub Actions step log. A line
containing a `::` workflow command (`::error::`, `::add-mask::`) would be interpreted by the runner
rather than displayed. Low risk here (the content is our own build output), but the sanitisation is
free. **Fix:** wrap the evidence excerpts in `echo "::stop-commands::$(uuidgen)"` /
`echo "::<token>::"`, or strip a leading `::` with `sed 's/^/    /; s/::/:\u200b:/g'`.

### IN-05: `shell: bash` assertion can be satisfied by the wrong step

**File:** `scripts/__tests__/failsafe-binding.test.sh:258-264`
**Issue:** `grep -qE '^[[:space:]]*shell:[[:space:]]*bash' <<< "${JOB}"` matches anywhere in the job
block. The classifier step also declares `shell: bash`, so removing it from the maven step alone
leaves the assertion green. The companion `set -o pipefail` assertion limits the blast radius, but
the pairing is looser than the surrounding `[D-13]`-style anchoring the file claims to follow.
**Fix:** assert both properties within the same extracted step, e.g. scope the job block further to
the `- name: Run backend unit + Testcontainers ITs` step before testing.

### IN-06: Stale sentence about what the `test-backend` job covers

**File:** `CLAUDE.md` (§ Testing & Verification, "Backend tests" bullet)
**Issue:** "`cd backend && mvn -B test` runs `*Test.java` only. Covered by CI's `test-backend` job in
both workflows" — the job now runs `mvn --batch-mode verify`, not `mvn -B test`. The bullet
immediately below corrects this, but the two now contradict each other on a first read.
**Fix:** reword to "`mvn -B test` is the fast unit-only command; CI's `test-backend` job runs the
superset (`mvn --batch-mode verify`) — see the next bullet."

---

_Reviewed: 2026-08-26T03:04:12Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
