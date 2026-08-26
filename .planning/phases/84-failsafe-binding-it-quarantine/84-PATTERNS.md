# Phase 84: Failsafe Binding & IT Quarantine (Gap Closure) - Pattern Map

> **⚠ CORRECTION (2026-08-26, added after execution) — do not follow this file's CR-01 advice.**
>
> This map states that `84-REVIEW.md`'s CR-01 fix code is "already correct and tested against the
> live pom — copy verbatim." **That is false and was proven so twice** (by the planner, then
> independently by the plan-checker). The review's unanchored `/<pluginManagement>/` awk, run
> against the *correct* `backend/pom.xml`, extracts 22 lines containing zero Failsafe declarations,
> because `backend/pom.xml:162` is prose inside an XML comment. Copying it verbatim would have made
> the guard false-RED on a healthy pom. It was replaced in 84-05, not copied.
>
> Likewise this file's premise that WR-01's `<execution>` deletion must be sequenced with the CR-01
> fix is moot: WR-01's deletion was **overturned** (it would rest the whole IT binding on a `~/.m2`
> parent POM no repo-side guard can see). Nothing was deleted.
>
> **Superseded overall by D-08** (`84-CONTEXT.md`): the guard is moving off line/regex matching
> onto real XML/YAML parsers, so the "structural scoping via awk/grep idioms" this map recommends
> is no longer the target design. Treat the analog inventory below as historical.


**Mapped:** 2026-08-25
**Files analyzed:** 4 (all modified, none new)
**Analogs found:** 4 / 4
**Run type:** GAP-CLOSURE — fixes CR-01, CR-02 (blockers) and WR-01, WR-05 (warnings) from 84-REVIEW.md,
closing the `gaps` in 84-VERIFICATION.md. No new files, no RESEARCH.md.

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match Quality |
|----------------|------|-----------|-----------------|----------------|
| `scripts/__tests__/failsafe-binding.test.sh` | test (bash static-analysis suite) | transform (extract → assert) | `scripts/__tests__/ci-wiring.test.sh` | exact (same suite family, same `_helpers.sh` convention, same non-vacuity idiom) |
| `scripts/__tests__/failsafe-binding.test.sh` (VERIFY_CMD anchoring specifically) | test | transform | `scripts/__tests__/ci-wiring.test.sh` `[D-13]` step-block scoping | exact |
| `backend/pom.xml` | config (Maven build) | batch (lifecycle binding) | itself (no external analog needed — fix is a deletion, not a new pattern) | n/a |
| `scripts/ci-classify-backend-failure.sh` + its test | utility (log classifier) / test | transform (log → verdict) | `scripts/__tests__/doc-links.test.sh` (fixture-fidelity + anchored-assertion discipline) | role-match |

Note: `ci-classify-backend-failure.sh`/`.test.sh` fixes (WR-02/WR-03) are lower-severity warnings,
not blockers per 84-VERIFICATION.md's gap list, but the required_reading flags them explicitly
(WR-02/WR-03 in scope alongside CR-01/CR-02). Included below for completeness; prioritize CR-01/CR-02.

---

## Pattern Assignments

### `scripts/__tests__/failsafe-binding.test.sh` — CR-01 (structural scoping, not presence)

**Analog:** `scripts/__tests__/ci-wiring.test.sh` `[D-13]` (step-block scoping) and this same file's
own `extract_test_backend_job()` (lines 63-65), which already demonstrates the *correct* idiom one
function above the *broken* one.

**The bug pattern (current, lines 57-59):**
```bash
extract_failsafe_block() {
  awk '/<artifactId>maven-failsafe-plugin<\/artifactId>/{inblock=1} inblock{print} inblock&&/<\/plugin>/{exit}' "${POM}"
}
```
This matches the plugin element **anywhere in the file** — including under `<pluginManagement>`,
which is the exact shape of the original 2026-08-17 defect (a version pin that binds nothing).

**The correct idiom already in the same file (lines 63-65), which CR-01's fix must mirror:**
```bash
extract_test_backend_job() {
  awk '/^  test-backend:/{injob=1; next} /^  [a-zA-Z_-]+:[[:space:]]*$/{if(injob) exit} injob{print}' "$1"
}
```
This scopes to a structural region (a job key) and exits at the next sibling key — never a bare
"does this string appear somewhere" test.

**84-REVIEW.md's CR-01 fix (copy verbatim, it is already correct and tested against the live pom):**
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
Then feed `extract_failsafe_block` from `${BUILD_PLUGINS}` (a string), not `"${POM}"` (a file) —
`extract_failsafe_block` needs a small signature change to accept a string via `<<<` the same way
`extract_test_backend_job` accepts a `$1` file argument. Follow the existing convention: this file's
functions take either a bound global (`${POM}`) or an explicit arg (`"$1"`); pick whichever keeps
the call sites readable, and update every call site in the same commit — do not leave a stale call
still reading the whole file.

**Also required in the same commit (per the review's fix note):** update
`scripts/__tests__/README.md`'s **"33 assertions"** figure (now 34, since CR-01 adds one) and
`ci-wiring.test.sh`'s `[D-14]` README-parity block, mirroring exactly how prior assertion-count
bumps were handled elsewhere in this suite family (see `[D-14]`'s own comment block, lines 270-277,
which documents the parity mechanism this new assertion count must satisfy).

---

### `scripts/__tests__/failsafe-binding.test.sh` — CR-02 (anchor the whole command line, not a substring)

**Analog:** the file's own `[test-backend]` block (lines ~230-300) which already anchors multiple
assertions to the *extracted job block* rather than the whole file — the missing piece is anchoring
the *specific line* rather than a substring within it.

**The bug pattern (current, lines 52 + 130-137):**
```bash
readonly VERIFY_CMD='mvn --batch-mode verify'
...
if grep -qF -- "${VERIFY_CMD}" <<< "${JOB}"; then
  echo "  PASS: [ci] ${WF} test-backend runs '${VERIFY_CMD}'"
  ...
```
`mvn --batch-mode verify -DskipITs` contains this substring and passes.

**84-REVIEW.md's CR-02 fix (copy verbatim):**
```bash
# Exact line, not a substring: `mvn --batch-mode verify -DskipITs` contains VERIFY_CMD and would
# otherwise pass while skipping every IT (proven: BUILD SUCCESS, "Tests are skipped." x4).
if grep -qE "^[[:space:]]*${VERIFY_CMD} 2>&1 \| tee " <<< "${JOB}"; then ... fi

SKIP_FLAGS="$(grep -cE 'skipITs|skipTests|maven\.test\.skip|failIfNoSpecifiedTests' <<< "${JOB}" || true)"
assert_eq "[ci] ${WF} test-backend passes NO test-skipping flag to maven (any one of these silently un-gates the seven ITs)" \
  "0" "${SKIP_FLAGS}"
```
Verify the exact trailing text (`2>&1 | tee `) against the real line in both workflow files before
hardcoding it — `grep -n "mvn --batch-mode verify" .github/workflows/ci-cloudrun.yml
.github/workflows/ci-railway.yml` to confirm the literal suffix, since a mismatched anchor would
make this assertion FAIL on a currently-correct file (a false positive is as much a regression here
as a missed bypass). Use `assert_eq`/inline PASS-FAIL exactly like every other block in this file —
do not introduce a third counting idiom.

---

### `backend/pom.xml` — WR-01 (drop the duplicate execution, keep only the load-bearing config)

**Analog:** none needed — this is a targeted deletion inside the file itself. The existing
comment block immediately above (lines 155-162) is the pattern to extend, not replace.

**Current state (lines 164-188):**
```xml
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-failsafe-plugin</artifactId>
  <configuration>
    <failIfNoTests>true</failIfNoTests>
    <classesDirectory>${project.build.outputDirectory}</classesDirectory>
  </configuration>
  <executions>
    <execution>
      <id>integration-tests</id>
      <goals>
        <goal>integration-test</goal>
        <goal>verify</goal>
      </goals>
    </execution>
  </executions>
</plugin>
```

**84-REVIEW.md's WR-01 fix (copy verbatim; drops the duplicate execution AND the redundant
`classesDirectory` restatement, since the parent's `pluginManagement` default execution already
provides both goals and that same `classesDirectory` value):**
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

**CRITICAL cross-file dependency — must be fixed in the SAME commit as the pom.xml change:**
`failsafe-binding.test.sh` lines ~82-100 currently *require* the `<goal>integration-test</goal>` and
`<goal>verify</goal>` elements and the `<classesDirectory>` element to be present inside
`extract_failsafe_block()`'s output. If those goals/config move out of the local `<executions>`
block (because the block is deleted) but the *inherited* `pluginManagement` default execution still
provides them, those specific assertions will go from "checking something real" to either false-red
(if they can no longer find the strings in `${FS_BLOCK}` because the local plugin element now truly
lacks them) or continue passing vacuously for the wrong reason. Re-read 84-REVIEW.md's own caveat:
"the correct minimal fix ... would turn the guard red" — this means CR-01/CR-02's rewritten
assertions must be re-verified against a pom that has ALSO had WR-01 applied, not just against
today's pom. Do this in one plan, one commit, with the suite re-run after both changes land — do not
split pom.xml and the test file across separate commits.

---

### `backend/pom.xml`, `scripts/__tests__/failsafe-binding.test.sh` — WR-05 (dangling todo citation)

**Analog:** `scripts/__tests__/doc-links.test.sh`'s own stated purpose — this warning is precisely
the class of defect that suite exists to catch, except it doesn't scan `.xml`/`.sh` (see
`doc-links.test.sh`'s `SCAN_FILES`/skip-rules comment, lines ~13-30) so it's a manual grep-and-fix.

**Three exact locations to repoint** (all found via `grep -n "todos/pending" backend/pom.xml
scripts/__tests__/failsafe-binding.test.sh`, confirmed above):
```
backend/pom.xml:160:
        .planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md

scripts/__tests__/failsafe-binding.test.sh:14:
#   .planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md

scripts/__tests__/failsafe-binding.test.sh:325:
  echo ".planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md"
```
Replace all three with:
```
.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md
```
**Do NOT touch line 204** of the same file:
```bash
if ! grep -rlF "${CLASS}" .planning/todos/pending/ >/dev/null 2>&1; then
```
This is the D-03 ledger's *live policy directory* reference (where a future quarantine's todo must
be filed) — correct as written, not a stale citation. Confirm the todo file actually exists at the
new path before committing (`ls .planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`).

---

### `scripts/ci-classify-backend-failure.sh` + `scripts/__tests__/ci-classify-backend-failure.test.sh` — WR-02/WR-03 (lower priority; not a verification blocker)

**Analog:** `scripts/__tests__/doc-links.test.sh`'s discipline of asserting on a *distinguishing*
substring, not one shared by two possible outcomes — the same defect class as CR-01/CR-02 (an
assertion that can't actually discriminate the failure mode it claims to check).

**WR-02 — INFRASTRUCTURE-only verdict unreachable on real logs. Fix (verbatim from 84-REVIEW.md):**
```bash
# f1/f2 fixtures: add the summary line every real Failsafe run emits
echo '[ERROR] Tests run: 62, Failures: 0, Errors: 62, Skipped: 0' >> "${WORK}/f1-ryuk.log"

# assert on the whole verdict line, not a substring shared with the MIXED banner
assert_contains "[f1] ... classified INFRASTRUCTURE (not MIXED)" \
  "CLASSIFICATION: INFRASTRUCTURE —" "${OUT}"
```
And in `scripts/ci-classify-backend-failure.sh` (current line, this exact `readonly` shown above),
require a non-zero `Failures:` count instead of counting cascaded `Errors:`:
```bash
readonly ASSERT_PATTERN='Tests run:.*Failures: [1-9]|AssertionError|org\.opentest4j|ComparisonFailure|expected:.*but was:'
```

**WR-03 — generic `Status 500` misroutes real failures. Fix (verbatim from 84-REVIEW.md):**
```bash
readonly INFRA_PATTERN='ContainerLaunchException|Could not start container|Container startup failed|Timed out waiting for container port|RyukResourceReaper|testcontainers/ryuk|dockerjava\.api\.exception|InternalServerErrorException: Status 500|Could not find a valid Docker environment|DockerClientProviderStrategy'
```
Note this drops the bare `Status 500` and bare `InternalServerErrorException` tokens from the
current pattern (shown above under "Current state") and anchors `InternalServerErrorException` to
the colon-qualified docker-java form only.

---

## Shared Patterns

### Non-vacuity floor (applies to any new/modified assertion in this phase)
**Source:** `scripts/__tests__/ci-wiring.test.sh` lines 122-131 (`SUITE_COUNT -ge 1`) and
`scripts/__tests__/doc-links.test.sh` line 86 (`MIN_EXPECTED_PATHS=40`).
```bash
if [[ "${SUITE_COUNT}" -ge 1 ]]; then
  echo "  PASS: [D-07] at least one *.test.sh suite discovered on disk (found ${SUITE_COUNT})"
else
  echo "  FAIL: [D-07] at least one *.test.sh suite discovered on disk — found 0"
fi
```
**Apply to:** any new extraction helper added for CR-01 (e.g. `extract_build_plugins`) — the pattern
of proving the extractor actually found *something* before trusting an empty result as "clean."

### Structural scoping over substring match (the actual defect class this gap-closure fixes)
**Source:** `scripts/__tests__/failsafe-binding.test.sh`'s own `extract_test_backend_job()` (lines
63-65) and `ci-wiring.test.sh`'s `[D-13]` step-block extraction — both scope to a named structural
region (a YAML job key, a step name) and `exit` at the next sibling, rather than grepping the whole
file. CR-01 and CR-02 are both instances of the *opposite*, broken pattern (unanchored substring
match) that this repo's own established convention already avoids elsewhere in the same file.
**Apply to:** `extract_build_plugins()` (CR-01) and the rewritten `VERIFY_CMD` line assertion (CR-02).

### No pipes into `grep -q` under `set -o pipefail`
**Source:** `failsafe-binding.test.sh` header comment (lines 29-33), citing the measured 2026-08-23
SIGPIPE flake (90/500 spurious failures).
**Apply to:** any new grep added for CR-01/CR-02/WR-02/WR-03 — always `grep -qF -- X <<< "$STR"`,
never `producer | grep -q`.

### Assertion-count bookkeeping is cross-file
**Source:** `ci-wiring.test.sh`'s `[D-14]` block (README-vs-observed count parity) and
`scripts/__tests__/README.md`'s per-suite `**N assertions.**` line.
**Apply to:** every fix above that adds an assertion (CR-01 adds ≥1, CR-02's SKIP_FLAGS assertion
adds ≥1) — update `README.md`'s count for `failsafe-binding.test.sh` in the same commit, or
`[D-14]` will go red on the next `ci-wiring.test.sh` run.

## No Analog Found

None — all four files have a workable analog or a self-contained review-authored fix.

## Metadata

**Analog search scope:** `scripts/__tests__/*.test.sh`, `backend/pom.xml`, `scripts/ci-classify-backend-failure.sh`
**Files scanned:** `failsafe-binding.test.sh`, `ci-wiring.test.sh`, `doc-links.test.sh`, `_helpers.sh`,
`backend/pom.xml`, `ci-classify-backend-failure.sh`
**Pattern extraction date:** 2026-08-25
**Source of fix code:** 84-REVIEW.md (CR-01, CR-02, WR-01, WR-02, WR-03 all ship working, reviewer-
authored code — this map cites it verbatim rather than re-deriving it, per the review's own framing:
"the fixes ... are already specified with working code").
