#!/usr/bin/env bash
set -euo pipefail

# failsafe-binding.test.sh — DB-free static enforcement that the Maven Failsafe binding which makes
# the seven Testcontainers ITs gate a deploy is still present, still complete, and still reachable
# from CI. Phase 84, TEST-08.
#
# Why this suite exists: until 2026-08-25 `mvn verify` ran **zero** integration tests and still
# reported BUILD SUCCESS. Two independent facts combined — `backend/pom.xml` bound no Failsafe
# execution, and Surefire's default includes (`**/Test*.java`, `**/*Test.java`, `**/*Tests.java`,
# `**/*TestCase.java`) never match `*IT.java`. Seven Testcontainers ITs had therefore never gated a
# deploy, while the CI step was *named* "Run backend unit + Testcontainers ITs", which is exactly
# what made it hard to see. Full history:
#   .planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md
#
# 84-01 closed the runtime hole and proved it with an injected failure. This suite is the static
# layer: it fails loudly if anyone deletes, weakens, or silently unbinds that fix.
#
# ── HARD DESIGN CONSTRAINT: this suite must NEVER invoke maven ────────────────────────────────
# `ci-wiring.test.sh`'s [D-14] block RE-RUNS every DB-free suite in this directory on every CI push
# and compares the observed `Results: N passed` against README.md's quoted figure. A suite that
# shelled out to a build would add minutes to that block on every push and would make Docker a
# dependency of a deliberately DB-free check. Everything below is static analysis of files already
# on disk. Do not "improve" this suite by making it run the build — that is a regression, not a
# feature.
#
# ── Assertion-count stability ─────────────────────────────────────────────────────────────────
# Loops accumulate into a single counter and assert ONCE. Never one assertion per discovered file:
# [D-14] pins this suite's count against the README, so a per-file count would go red every time an
# IT class is added or removed — punishing unrelated work for this suite's bookkeeping.
#
# ── No pipes into `grep -q` ───────────────────────────────────────────────────────────────────
# Every membership test below uses a here-string, never `producer | grep -q`. That pipe form is
# racy under `set -o pipefail` (which this suite sets): grep -q exits on first match, the producer
# takes SIGPIPE, the pipeline status becomes 141, and the check reports a failure that is not real.
# Measured 2026-08-23: 90 spurious failures in 500 runs on a 23KB haystack. ci-wiring.test.sh's
# [D-07(5)] enforces this for _helpers.sh; the same discipline applies here by hand.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

cd "${REPO_ROOT}"

readonly POM="backend/pom.xml"
readonly CI_CLOUDRUN=".github/workflows/ci-cloudrun.yml"
readonly CI_RAILWAY=".github/workflows/ci-railway.yml"
readonly IT_ROOT="backend/src/test"
# The exact command string both workflows must run. Kept in ONE place so the literal appears once:
# this suite asserts ON that string, it never executes a build (see the header constraint).
readonly VERIFY_CMD='mvn --batch-mode verify'

# strip_xml_comments — emits a file's content with every XML comment block removed. A line
# opening a comment (containing <!--) starts suppression; the line carrying the closing marker
# (-->) ends it; both are dropped, as is everything between. This exists because prose inside a
# comment must never be able to satisfy or defeat a structural match — the exact way
# 84-REVIEW.md's own CR-01 fix code broke: its unanchored /<pluginManagement>/ match hit a comment
# reading "...via <pluginManagement>." and suppressed everything after it, including the real
# Failsafe element.
strip_xml_comments() {
  awk '
    /<!--/ && /-->/ { next }
    /<!--/          { incomment = 1; next }
    incomment && /-->/ { incomment = 0; next }
    incomment       { next }
    { print }
  ' "$1"
}

# extract_build_plugins — the <build> region of backend/pom.xml, comment-stripped, with any
# <pluginManagement> sub-region excluded. Boundary tags are matched as WHOLE ELEMENT LINES
# (optional leading whitespace, the tag, optional trailing whitespace, end of line) — never as
# unanchored substrings, which is exactly what broke 84-REVIEW.md's own attempt at this function.
# A Failsafe element that lives under <pluginManagement> pins a version and binds NOTHING to the
# build lifecycle — that is the original 2026-08-17 defect's exact shape.
extract_build_plugins() {
  strip_xml_comments "${POM}" | awk '
    inbuild && /^[[:space:]]*<\/build>[[:space:]]*$/ { exit }
    /^[[:space:]]*<build>[[:space:]]*$/ { inbuild = 1; next }
    inbuild && /^[[:space:]]*<pluginManagement>[[:space:]]*$/ { inpm = 1; next }
    inbuild && /^[[:space:]]*<\/pluginManagement>[[:space:]]*$/ { inpm = 0; next }
    inbuild && !inpm { print }
  '
}

# extract_failsafe_block — the Failsafe <plugin> element only, read from a STRING on stdin (the
# caller passes the comment-stripped, pluginManagement-excluded ${BUILD_PLUGINS} region — never
# the whole file — so a relocated or pluginManagement-only Failsafe element cannot be found here).
# Assertions about the plugin must be scoped to it: backend/pom.xml legitimately contains other
# <version> elements, so a whole-file grep for <version> would be meaningless (assertion 7).
extract_failsafe_block() {
  awk '/<artifactId>maven-failsafe-plugin<\/artifactId>/{inblock=1} inblock{print} inblock&&/<\/plugin>/{exit}'
}

# extract_test_backend_job — the `test-backend:` job block of a workflow, up to the next top-level
# job key. Scoping matters: an unanchored match elsewhere in the file could satisfy assertions 8-11
# vacuously. Precedent: ci-wiring.test.sh's [D-13] anchors on the deploy job for the same reason.
extract_test_backend_job() {
  awk '/^  test-backend:/{injob=1; next} /^  [a-zA-Z_-]+:[[:space:]]*$/{if(injob) exit} injob{print}' "$1"
}

# extract_named_step — takes a job block on stdin and a step name as $1. Emits only that step's
# lines, from its `- name: <name>` line to (not including) the next sibling `- ` list item. This
# scopes the shell/pipefail assertions to the maven step ITSELF rather than the whole job block
# (IN-05): the classifier step also declares `shell: bash`, so an unscoped assertion can be
# satisfied by the wrong step, leaving removing `shell: bash` from the maven step alone undetected.
extract_named_step() {
  local target="- name: $1"
  awk -v target="${target}" '
    {
      trimmed = $0
      sub(/^[[:space:]]*/, "", trimmed)
    }
    trimmed == target { instep = 1 }
    instep && trimmed != target && trimmed ~ /^- / { exit }
    instep { print }
  '
}

# ledger_offenders — the D-03 quarantine ledger's enforcement path, extracted so the SAME function
# serves both the live check (against backend/src/test and .planning/todos/pending/) and the
# synthetic fixture harness below (IN-01 / 84-REVIEW.md): a fixture proof is only evidence about
# the shipped code path because both call sites run this exact function, never a copy of its logic.
#
# Arguments: $1 = newline-separated list of *IT.java-shaped file paths, $2 = todo directory to
# search for a matching filed todo. Emits one "OFFENDER <Class>: <reason>" line per offender to
# stdout, then a final "SUMMARY candidates=<N> offenders=<M>" line — candidates counts every
# @Disabled class evaluated (drives the live PASS message's vacuity statement), offenders is the
# D-03-noncompliant subset. Preserves the two original offence conditions exactly: a bare
# @Disabled with no extractable reason, and an @Disabled with a reason where no file under the
# todo directory names the class.
ledger_offenders() {
  local it_files="$1" todo_dir="$2"
  local offenders=0
  local candidates=0
  if [ -n "${it_files}" ]; then
    while IFS= read -r f; do
      [ -z "$f" ] && continue
      local disable_line
      disable_line="$(grep -m1 '@Disabled' "$f" || true)"
      [ -z "${disable_line}" ] && continue
      candidates=$((candidates + 1))
      local class
      class="$(basename "$f" .java)"

      local reason
      reason="$(printf '%s' "${disable_line}" | sed -n 's/.*@Disabled([[:space:]]*"\([^"]*\)".*/\1/p')"
      if [ -z "${reason}" ]; then
        echo "OFFENDER ${class}: @Disabled carries no reason string (D-03 requires one)"
        offenders=$((offenders + 1))
        continue
      fi

      if ! grep -rlF "${class}" "${todo_dir}" >/dev/null 2>&1; then
        echo "OFFENDER ${class}: @Disabled with a reason but no todo under ${todo_dir} names it"
        offenders=$((offenders + 1))
      fi
    done <<< "${it_files}"
  fi
  echo "SUMMARY candidates=${candidates} offenders=${offenders}"
}

echo "=== failsafe-binding.test.sh ==="
echo

# ── Binding integrity (1-7) ───────────────────────────────────────────────────────────────────
echo "[binding] backend/pom.xml still carries a complete Failsafe binding..."

assert_file_exists "[binding] ${POM} exists" "${POM}"

FS_DECL_COUNT="$(grep -c '<artifactId>maven-failsafe-plugin</artifactId>' "${POM}" || true)"
assert_eq "[binding] Failsafe plugin is declared exactly once (a second declaration would make the effective config ambiguous)" \
  "1" "${FS_DECL_COUNT}"

BUILD_PLUGINS="$(extract_build_plugins)"

if [ -n "${BUILD_PLUGINS}" ] && grep -qF -- '<artifactId>spring-boot-maven-plugin</artifactId>' <<< "${BUILD_PLUGINS}"; then
  echo "  PASS: [binding] non-vacuity floor — the <build><plugins> extraction is non-empty and contains the spring-boot-maven-plugin anchor"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] non-vacuity floor — the <build><plugins> extraction is empty or missing the spring-boot-maven-plugin anchor"
  echo "        A broken extractor that silently returned nothing would otherwise let every"
  echo "        assertion below read a corrupted or relocated pom as clean."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

if grep -qF -- '<artifactId>maven-failsafe-plugin</artifactId>' <<< "${BUILD_PLUGINS}"; then
  echo "  PASS: [binding] Failsafe is declared under <build><plugins> (lifecycle-bound), not <pluginManagement>"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] Failsafe is NOT under <build><plugins> — a pluginManagement-only entry"
  echo "        pins a version and binds NOTHING. This is the original 2026-08-17 defect's exact shape."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

FS_BLOCK="$(extract_failsafe_block <<< "${BUILD_PLUGINS}")"

if grep -qF -- '<goal>integration-test</goal>' <<< "${FS_BLOCK}"; then
  echo "  PASS: [binding] the integration-test goal is bound"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] the integration-test goal is NOT bound in ${POM}"
  echo "        Without it Failsafe never runs the *IT.java classes at all."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

if grep -qF -- '<goal>verify</goal>' <<< "${FS_BLOCK}"; then
  echo "  PASS: [binding] the verify goal is bound"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] the verify goal is NOT bound in ${POM}"
  echo "        integration-test RUNS the ITs but never fails the build; verify is the goal that"
  echo "        reads the summary and fails it. Binding only the first recreates the original"
  echo "        defect in a new costume: ITs execute, nothing gates."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

if grep -qE -- '<failIfNoTests>[[:space:]]*true[[:space:]]*</failIfNoTests>' <<< "${FS_BLOCK}"; then
  echo "  PASS: [binding] failIfNoTests is true"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] failIfNoTests is not set to true in ${POM}"
  echo "        Its default is FALSE. Left at the default, an include pattern that stops matching"
  echo "        produces a green build that tested nothing — the precise failure mode this phase"
  echo "        closed. This is the non-vacuity guarantee (TEST-08) at the build level."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

if grep -qF -- '<classesDirectory>${project.build.outputDirectory}</classesDirectory>' <<< "${FS_BLOCK}"; then
  echo "  PASS: [binding] classesDirectory points at the plain output dir, not the repackaged jar"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] classesDirectory is not pinned to \${project.build.outputDirectory}"
  echo "        spring-boot-maven-plugin's repackage goal runs at package (BEFORE integration-test)"
  echo "        and replaces the jar with a fat jar whose classes sit under BOOT-INF/classes."
  echo "        Failsafe's default classesDirectory cannot load them -> ClassNotFoundException."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

FS_VERSION_COUNT="$(printf '%s' "${FS_BLOCK}" | grep -c '<version>' || true)"
assert_eq "[binding] no literal <version> inside the Failsafe plugin element (the parent's pluginManagement pin stays the only source)" \
  "0" "${FS_VERSION_COUNT}"

# WR-01 divergence guard: the local <execution id="integration-tests"> is a DELIBERATE duplicate
# of the parent's inherited default execution, kept as insurance (see the pom comment). It stays
# harmless only while Surefire's config-checksum dedup keeps both executions' effective config
# identical — which holds only as long as NEITHER execution carries its own <configuration>. The
# plugin-level <configuration> (failIfNoTests, classesDirectory) is fine and expected; it sits
# BEFORE <executions> in FS_BLOCK, so this only counts configuration AFTER that point.
FS_EXECUTIONS_REGION="$(awk '/<executions>/{f=1} f{print}' <<< "${FS_BLOCK}")"
FS_EXEC_CONFIG_COUNT="$(grep -cF -- '<configuration>' <<< "${FS_EXECUTIONS_REGION}" || true)"
if [ "${FS_EXEC_CONFIG_COUNT}" = "0" ]; then
  echo "  PASS: [binding] no execution-level <configuration> inside the Failsafe plugin element"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] an execution-level <configuration> exists inside the Failsafe plugin element"
  echo "        The duplicate <execution id=\"integration-tests\"> is deliberate and inert ONLY while"
  echo "        both executions' effective config matches by checksum. An execution-level"
  echo "        <configuration> breaks that dedup, and the full seven-container Testcontainers suite"
  echo "        runs TWICE — roughly +140s on CI and doubled exposure to the D-05/D-06"
  echo "        container-startup flakiness."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
echo

# ── CI invocation (8-11) ──────────────────────────────────────────────────────────────────────
echo "[ci] both workflows' test-backend job actually runs the bound command..."

for WF in "${CI_CLOUDRUN}" "${CI_RAILWAY}"; do
  JOB="$(extract_test_backend_job "${WF}")"

  # Anchored whole-line match, not a substring: `mvn --batch-mode verify -DskipITs` CONTAINS
  # VERIFY_CMD and would otherwise pass while every IT is skipped (proven: BUILD SUCCESS,
  # "Tests are skipped." x4 — captured in 84-REVIEW.md's CR-02 finding).
  if grep -qE -- "^[[:space:]]*${VERIFY_CMD} 2>&1 \| tee " <<< "${JOB}"; then
    echo "  PASS: [ci] ${WF} test-backend runs the EXACT verify line, with nothing appended"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [ci] ${WF} test-backend does NOT run the exact '${VERIFY_CMD} 2>&1 | tee ...' line"
    echo "        Either the command changed shape, or a flag was appended to it — a maven"
    echo "        skip flag here silently un-gates all seven ITs while still 'containing' VERIFY_CMD."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  # Skip-flag-absence assertion over a comment-free view of the job block. The comment-stripping
  # is LOAD-BEARING, not cosmetic: this same commit adds a workflow comment naming these flags as
  # forbidden, immediately above the maven line — an unfiltered grep -c would count that comment
  # and make this assertion self-invalidating on a correct file.
  JOB_NO_COMMENTS="$(grep -vE '^[[:space:]]*#' <<< "${JOB}")"
  SKIP_FLAGS="$(grep -cE -- 'skipITs|skipTests|maven\.test\.skip|failIfNoSpecifiedTests' <<< "${JOB_NO_COMMENTS}" || true)"
  assert_eq "[ci] ${WF} test-backend passes NO test-skipping flag to maven (any one of these silently un-gates the seven ITs)" \
    "0" "${SKIP_FLAGS}"

  if grep -qE -- 'SPRING_PROFILES_ACTIVE:[[:space:]]*it' <<< "${JOB}"; then
    echo "  PASS: [ci] ${WF} test-backend sets the 'it' Spring profile"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [ci] ${WF} test-backend does not set SPRING_PROFILES_ACTIVE: it"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  # WR-07: the test-backend job pulls and runs third-party Docker images; it should not inherit
  # an ambient read/write repository token. Scoped to the extracted job block, whole-line match.
  if grep -qE -- '^[[:space:]]*permissions:[[:space:]]*$' <<< "${JOB}" \
     && grep -qE -- '^[[:space:]]*contents:[[:space:]]*read[[:space:]]*$' <<< "${JOB}"; then
    echo "  PASS: [test-backend] ${WF} test-backend job declares a read-only contents permission"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} test-backend job does NOT declare contents: read permissions"
    echo "        This job runs third-party Docker images; it should not inherit an ambient"
    echo "        read/write GITHUB_TOKEN."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
done
echo

# ── IT enumeration + D-03 quarantine ledger (12-15) ───────────────────────────────────────────
echo "[its] the IT set is discoverable, anchored, and every disable is accounted for..."

# `find`, not a bare glob: under zsh a non-matching glob aborts the command (nomatch), and under
# bash it passes the literal pattern through — neither yields an honest empty set.
IT_FILES="$(find "${IT_ROOT}" -type f -name '*IT.java' 2>/dev/null | sort || true)"
IT_COUNT=0
[ -n "${IT_FILES}" ] && IT_COUNT="$(printf '%s\n' "${IT_FILES}" | wc -l | tr -d ' ')"

if [ "${IT_COUNT}" -ge 1 ]; then
  echo "  PASS: [its] non-vacuity floor — discovered ${IT_COUNT} *IT.java class(es)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [its] discovered ZERO *IT.java classes under ${IT_ROOT}"
  echo "        A green run that checked nothing is the exact failure mode this suite exists to"
  echo "        prevent. Either the walk is broken or the ITs moved; both must fail loudly."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# Named anchor: makes a walk that silently pointed at the wrong directory fail rather than pass
# over an empty-but-plausible set. If MatchControllerIT is ever legitimately renamed or removed,
# THIS LINE MUST MOVE IN THE SAME COMMIT.
if grep -qF -- 'MatchControllerIT.java' <<< "${IT_FILES}"; then
  echo "  PASS: [its] named anchor MatchControllerIT.java is in the discovered set"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [its] MatchControllerIT.java is missing from the discovered set"
  echo "        Either the walk is pointing at the wrong directory, or this class was renamed or"
  echo "        removed — in which case update this anchor in the same commit."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# D-03 made executable via ledger_offenders() (shared with the fixture harness below — see its
# header comment). Aggregate counter, one assertion (see the assertion-count note in the header).
LEDGER_OUTPUT="$(ledger_offenders "${IT_FILES}" ".planning/todos/pending/")"
LEDGER_OFFENDER_LINES="$(grep '^OFFENDER ' <<< "${LEDGER_OUTPUT}" || true)"
LEDGER_SUMMARY="$(grep '^SUMMARY ' <<< "${LEDGER_OUTPUT}")"
LEDGER_CANDIDATES="$(sed -n 's/^SUMMARY candidates=\([0-9]*\) offenders=.*/\1/p' <<< "${LEDGER_SUMMARY}")"
OFFENDERS="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${LEDGER_SUMMARY}")"

if [ -n "${LEDGER_OFFENDER_LINES}" ]; then
  while IFS= read -r line; do
    echo "        ${line}"
  done <<< "${LEDGER_OFFENDER_LINES}"
fi

# The PASS line states its own vacuity (IN-01): a reader must not be able to mistake "nothing to
# check" for "checked and clean". Today's tree has zero @Disabled ITs, so this branch is what a
# live run actually prints — quoted verbatim in 84-06-SUMMARY.md.
if [ "${LEDGER_CANDIDATES}" -eq 0 ]; then
  LEDGER_LABEL="[its] D-03 ledger — zero @Disabled ITs on this tree; evaluated 0 candidates (a vacuous pass is stated explicitly, not implied)"
else
  LEDGER_LABEL="[its] D-03 ledger — evaluated ${LEDGER_CANDIDATES} @Disabled candidate(s); every one carries a reason AND a filed todo naming it"
fi
assert_eq "${LEDGER_LABEL}" "0" "${OFFENDERS}"

# ── D-03 ledger fixture harness (IN-01, 84-REVIEW.md) ─────────────────────────────────────────
# Exercises all three of ledger_offenders()'s enforcement outcomes plus the near-miss adjacency
# case against a synthetic tree — never backend/src/test (a real *IT.java file, even briefly, is
# on the deploy gate's critical path). All fixture paths live under a mktemp -d, removed by a
# trap on EXIT, mirroring ci-classify-backend-failure.test.sh's idiom exactly.
LEDGER_FIXTURE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/gsd-ledger-fixture-XXXXXX")"
ledger_fixture_cleanup() { rm -rf "${LEDGER_FIXTURE_DIR}"; }
trap ledger_fixture_cleanup EXIT

FIXTURE_SRC="${LEDGER_FIXTURE_DIR}/src"
FIXTURE_TODOS="${LEDGER_FIXTURE_DIR}/todos"
mkdir -p "${FIXTURE_SRC}" "${FIXTURE_TODOS}"

cat > "${FIXTURE_SRC}/BareDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.Disabled;

@Disabled
class BareDisabledFixtureIT {
}
FIXTURE

cat > "${FIXTURE_SRC}/UnfiledDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.Disabled;

@Disabled("container startup flakiness under investigation")
class UnfiledDisabledFixtureIT {
}
FIXTURE

cat > "${FIXTURE_SRC}/FiledDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.Disabled;

@Disabled("container startup flakiness under investigation")
class FiledDisabledFixtureIT {
}
FIXTURE

cat > "${FIXTURE_SRC}/NearMissDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.Disabled;

@Disabled("container startup flakiness under investigation")
class NearMissDisabledFixtureIT {
}
FIXTURE

cat > "${FIXTURE_TODOS}/filed-fixture-todo.md" <<'FIXTURE'
# Fixture todo (filed)

This synthetic todo names FiledDisabledFixtureIT as the quarantined class, for the fixture
harness in scripts/__tests__/failsafe-binding.test.sh. It is not a real todo.
FIXTURE

cat > "${FIXTURE_TODOS}/near-miss-fixture-todo.md" <<'FIXTURE'
# Fixture todo (near miss)

This synthetic todo exists in the fixture todo directory but deliberately does not name the
quarantined class, for the fixture harness in scripts/__tests__/failsafe-binding.test.sh.
FIXTURE

echo "[its] D-03 ledger fixture harness — exercising ledger_offenders() against synthetic cases..."

CASE1_OUT="$(ledger_offenders "${FIXTURE_SRC}/BareDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE1_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE1_OUT}")"
assert_eq "[its] D-03 ledger fixture — a bare @Disabled with no reason is an offender" "1" "${CASE1_COUNT}"
assert_contains "[its] D-03 ledger fixture — bare-disabled offender line names BareDisabledFixtureIT" \
  "OFFENDER BareDisabledFixtureIT" "${CASE1_OUT}"

CASE2_OUT="$(ledger_offenders "${FIXTURE_SRC}/UnfiledDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE2_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE2_OUT}")"
assert_eq "[its] D-03 ledger fixture — an @Disabled with a reason but no filed todo is an offender" "1" "${CASE2_COUNT}"
assert_contains "[its] D-03 ledger fixture — unfiled offender line names UnfiledDisabledFixtureIT" \
  "OFFENDER UnfiledDisabledFixtureIT" "${CASE2_OUT}"

CASE3_OUT="$(ledger_offenders "${FIXTURE_SRC}/FiledDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE3_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE3_OUT}")"
assert_eq "[its] D-03 ledger fixture — an @Disabled with a reason AND a matching todo is accepted" "0" "${CASE3_COUNT}"

CASE4_OUT="$(ledger_offenders "${FIXTURE_SRC}/NearMissDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE4_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE4_OUT}")"
assert_eq "[its] D-03 ledger fixture — a todo that exists but does not name the class is still an offender" "1" "${CASE4_COUNT}"
assert_contains "[its] D-03 ledger fixture — near-miss offender line names NearMissDisabledFixtureIT" \
  "OFFENDER NearMissDisabledFixtureIT" "${CASE4_OUT}"
echo

# No silent-skip escape hatch. disabledWithoutDocker turns a missing-Docker environment into
# SKIPPED tests rather than failures. That is a defensible local-developer convenience and a
# direct contradiction of TEST-08 on CI, where a skip is indistinguishable from a pass.
# Deliberately a CI-integrity assertion, not a stance on local ergonomics.
SKIP_HATCH=0
grep -qF 'disabledWithoutDocker' "${POM}" && SKIP_HATCH=$((SKIP_HATCH + 1))
if [ -n "${IT_FILES}" ]; then
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    grep -qF 'disabledWithoutDocker' "$f" && SKIP_HATCH=$((SKIP_HATCH + 1))
  done <<< "${IT_FILES}"
fi
assert_eq "[its] no disabledWithoutDocker escape hatch in the pom or any IT (a skip must never read as a pass on CI)" \
  "0" "${SKIP_HATCH}"
echo


# ── test-backend job contract: D-05 (ryuk) and D-06 (no retry, classify instead) ───────────────
# Every assertion here operates on the EXTRACTED test-backend job block, never on the whole file.
# ci-wiring.test.sh's [D-13] comment records an unanchored substring match there passing vacuously
# while the real key had been removed; that mistake is not repeated.
echo "[test-backend] D-05 / D-06 wiring is pinned against silent drift..."

for WF in "${CI_CLOUDRUN}" "${CI_RAILWAY}"; do
  JOB="$(extract_test_backend_job "${WF}")"

  # 1 + 2 — D-05: the reaper-disable is IN test-backend, and appears exactly ONCE in the file.
  # The second assertion is what proves "only there": not job level, not workflow level, not
  # test-frontend / test-scripts / deploy.
  if grep -qE 'TESTCONTAINERS_RYUK_DISABLED:[[:space:]]*"?true"?' <<< "${JOB}"; then
    echo "  PASS: [test-backend] ${WF} disables the Testcontainers reaper in test-backend (D-05)"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} does not set TESTCONTAINERS_RYUK_DISABLED in test-backend"
    echo "        D-05: ryuk is a measured failure point on CI (Docker 500 on create took all seven"
    echo "        ITs down on 2026-08-24) and runners are ephemeral, so there is nothing to reap."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  RYUK_FILE_TOTAL="$(grep -c 'TESTCONTAINERS_RYUK_DISABLED' "${WF}" || true)"
  assert_eq "[test-backend] ${WF} sets the reaper-disable exactly once in the whole file (D-05: only there, never job- or workflow-level)" \
    "1" "${RYUK_FILE_TOTAL}"

  # 3 — the exit-code integrity pair, SCOPED TO THE MAVEN STEP ITSELF (IN-05). An unscoped
  # `grep <<< "${JOB}"` can be satisfied by the classifier step's own `shell: bash`, leaving
  # removing it from the maven step alone undetected.
  MAVEN_STEP="$(extract_named_step 'Run backend unit + Testcontainers ITs' <<< "${JOB}")"

  if [ -n "${MAVEN_STEP}" ]; then
    echo "  PASS: [test-backend] non-vacuity floor — the named maven step was actually extracted"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] non-vacuity floor — extract_named_step found nothing for the maven step"
    echo "        A broken extractor returning empty would let the two assertions below pass vacuously."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  if grep -qE '^[[:space:]]*shell:[[:space:]]*bash' <<< "${MAVEN_STEP}"; then
    echo "  PASS: [test-backend] ${WF} declares shell: bash on the maven step itself, not merely somewhere in the job"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} the maven step itself has no 'shell: bash' declaration"
    echo "        The classifier step also declares shell: bash; an unscoped check could pass"
    echo "        vacuously if it, not the maven step, were the only source of that line."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  if grep -qF 'set -o pipefail' <<< "${MAVEN_STEP}"; then
    echo "  PASS: [test-backend] ${WF} sets pipefail inside the maven step itself"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} does not set pipefail inside the maven step"
    echo "        Without it the step reports tee's exit code and a FAILED BUILD DEPLOYS. This repo"
    echo "        has had an exit code laundered by a pipe twice; do not remove this line."
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  # 5 + 6 — D-06: the classifier is wired by exact path, guarded by failure(), and ordered AFTER
  # the maven step (a classifier running first would have no log to read). Caller and subject are
  # pinned together, the [D-13] pattern: a renamed script fails a test, not only a deploy.
  if grep -qF 'scripts/ci-classify-backend-failure.sh' <<< "${JOB}"; then
    echo "  PASS: [test-backend] ${WF} invokes the failure classifier by its exact repo path (D-06)"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} does not invoke scripts/ci-classify-backend-failure.sh"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  if grep -qE 'if:[[:space:]]*failure\(\)' <<< "${JOB}"; then
    echo "  PASS: [test-backend] ${WF} guards the classifier behind a failure condition"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} classifier step is not guarded by failure()"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  MVN_LINE="$(grep -n 'mvn --batch-mode verify' <<< "${JOB}" | head -1 | cut -d: -f1)"
  CLS_LINE="$(grep -n 'ci-classify-backend-failure.sh' <<< "${JOB}" | head -1 | cut -d: -f1)"
  if [ -n "${MVN_LINE}" ] && [ -n "${CLS_LINE}" ] && [ "${CLS_LINE}" -gt "${MVN_LINE}" ]; then
    echo "  PASS: [test-backend] ${WF} orders the classifier AFTER the maven step"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: [test-backend] ${WF} classifier is not ordered after maven (it would have no log)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  # 7 — D-06: no retry. DELIBERATE AND DECIDED, not an oversight. A retry can mask a genuine
  # regression; the problem was never the redness, it was that infra errors looked like test errors.
  RETRY_HITS="$(grep -cEi 'uses:.*retry|nick-fields/retry|continue-on-error' <<< "${JOB}" || true)"
  assert_eq "[test-backend] ${WF} attaches NO retry mechanism to the backend test step (D-06 — a retry would mask a real regression)" \
    "0" "${RETRY_HITS}"
done

# The classifier subject must exist on disk, not merely be referenced by the workflows.
assert_file_exists "[test-backend] the classifier script referenced by both workflows exists on disk" \
  "scripts/ci-classify-backend-failure.sh"

POM_RERUN="$(grep -c 'rerunFailingTestsCount' "${POM}" || true)"
assert_eq "[test-backend] backend/pom.xml does not configure Failsafe's rerun knob (D-06)" "0" "${POM_RERUN}"
echo

print_results
if [ "${FAIL_COUNT}" -gt 0 ]; then
  echo
  echo "The Failsafe binding is what makes the seven Testcontainers ITs gate a deploy."
  echo "A failure here means that gate is weakened or gone — see"
  echo ".planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md"
  exit 1
fi
echo "=== FAILSAFE-BINDING PASSED ==="
