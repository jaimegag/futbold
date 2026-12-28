#!/usr/bin/env bash
set -euo pipefail

# ci-check-maven-config.test.sh — DB-free fixture suite proving
# scripts/ci-check-maven-config.sh (D-01, D-04, D-05, D-06) fails closed.
#
# Why this suite exists: IN-03 / TEST-31, widened by TEST-32. Maven 3.9 reads
# `.mvn/maven.config` as extra CLI arguments and `.mvn/jvm.config` as JVM options for
# every build, so a flag that skips tests or hides their failures, in either file, rides
# along on CI's pinned `./mvnw --batch-mode verify` without touching its `run:` text.
# A check whose red path has never been exercised is indistinguishable from a check that
# cannot go red, so this suite runs the real, unmodified subject (SUBJECT below) against
# fixture directories built in a `mktemp -d` and removed on exit. Nothing here is a
# committed fixture.
#
# What this suite deliberately does NOT verify: the workflow wiring (there is no
# static pin by D-03; the Cloud Run dispatch proves Cloud Run, and a one-off `yq`
# read at verification time proves the Railway copy), and any later spelling, which is
# accepted (Phase 155 D-06; CLAUDE.md calibration rule 2(a)).
#
# Wired into the test-scripts job of both .github/workflows/ci-cloudrun.yml and
# .github/workflows/ci-railway.yml.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/ci-check-maven-config.sh"

source "${SCRIPT_DIR}/_helpers.sh"

# assert_not_contains label needle haystack — local by convention, exactly as in
# ci-verify-backend-origin.test.sh. _helpers.sh deliberately carries no inverse of
# assert_contains; each suite needing one defines it.
assert_not_contains() {
  local label="$1" needle="$2" haystack="$3"
  if grep -qF -- "${needle}" <<< "${haystack}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly found: $(printf '%q' "${needle}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

TMPDIR_ROOT="$(mktemp -d)"
trap 'rm -rf "${TMPDIR_ROOT}"' EXIT

# run_gate [args...] — runs the real SUBJECT with the given arguments, capturing
# combined output into GATE_OUT and the exit code into GATE_CODE without aborting
# the suite under `set -e`.
run_gate() {
  GATE_OUT="$(bash "${SUBJECT}" "$@" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

# run_gate_default — no argument, run from cwd `/`, which proves the default
# directory is resolved from the script's own location and not from cwd.
run_gate_default() {
  GATE_OUT="$(cd / && bash "${SUBJECT}" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

# ── Case 0: subject exists ───────────────────────────────────────────────────
assert_file_exists "[D-07] scripts/ci-check-maven-config.sh exists" "${SUBJECT}"

# ── Case 1: -DskipTests in maven.config is red and names file and flag ───────
FX1="${TMPDIR_ROOT}/case1"
mkdir -p "${FX1}"
printf '%s\n' '-DskipTests' > "${FX1}/maven.config"
run_gate "${FX1}"
assert_eq "[D-07] case 1: maven.config with -DskipTests exits 1 (not 2)" "1" "${GATE_CODE}"
assert_contains "[D-07] case 1: output names the file and the flag" "${FX1}/maven.config: -DskipTests" "${GATE_OUT}"

# ── Case 2: the committed tree passes, from any cwd, with a visible line ─────
run_gate_default
assert_eq "[D-07] case 2: committed backend/.mvn passes (exit 0)" "0" "${GATE_CODE}"
assert_contains "[D-07] case 2: output is a PASSED line" "MAVEN CONFIG CHECK: PASSED" "${GATE_OUT}"
assert_contains "[D-07] case 2: output names backend/.mvn/maven.config" "backend/.mvn/maven.config" "${GATE_OUT}"

# ── Case 3: a skip flag in jvm.config alone is red (D-05) ────────────────────
FX3="${TMPDIR_ROOT}/case3"
mkdir -p "${FX3}"
printf '%s\n' '-DskipTests=true' > "${FX3}/jvm.config"
run_gate "${FX3}"
assert_eq "[D-07] case 3: jvm.config with -DskipTests=true exits 1" "1" "${GATE_CODE}"
assert_contains "[D-07] case 3: output names jvm.config and the flag" "${FX3}/jvm.config: -DskipTests=true" "${GATE_OUT}"
assert_not_contains "[D-07] case 3: only the offending file is reported (no maven.config line)" "${FX3}/maven.config:" "${GATE_OUT}"

# ── Case 4: D-04's three shapes and capitalisation, ordering and adjacency ───
# maven.config carries a harmless `-T 1C` plus three offenders; jvm.config carries a
# harmless `-Xmx1g` plus one. Exact lines and the line count prove the harmless tokens
# are never reported, without a substring test a random mktemp path could trip.
FX4="${TMPDIR_ROOT}/case4"
mkdir -p "${FX4}"
printf '%s\n' '-T 1C' '-Dit.test=SomeIT' '-Dsurefire.failIfNoSpecifiedTests=false' '-DSkipITs' > "${FX4}/maven.config"
printf '%s\n' '-Xmx1g -Dtest=SomeTest' > "${FX4}/jvm.config"
run_gate "${FX4}"
assert_eq "[D-07] case 4: mixed shapes exit 1" "1" "${GATE_CODE}"
assert_eq "[D-07] case 4: line 1 is maven.config with its tokens in file order" \
  "${FX4}/maven.config: -Dit.test=SomeIT -Dsurefire.failIfNoSpecifiedTests=false -DSkipITs" \
  "$(head -n 1 <<< "${GATE_OUT}")"
assert_eq "[D-07] case 4: line 2 is jvm.config with its one token" \
  "${FX4}/jvm.config: -Dtest=SomeTest" \
  "$(sed -n 2p <<< "${GATE_OUT}")"
assert_eq "[D-07] case 4: line 3 is the FOUND summary" \
  "MAVEN CONFIG CHECK: FOUND" \
  "$(sed -n 3p <<< "${GATE_OUT}" | cut -c1-25)"
assert_eq "[D-07] case 4: exactly three output lines (two files merged or a harmless token reported would change this)" \
  "3" "$(grep -c '' <<< "${GATE_OUT}")"

# ── Case 5: a .mvn holding only the wrapper properties passes as absent ──────
FX5="${TMPDIR_ROOT}/case5"
mkdir -p "${FX5}/wrapper"
cp "${REPO_ROOT}/backend/.mvn/wrapper/maven-wrapper.properties" "${FX5}/wrapper/maven-wrapper.properties"
run_gate "${FX5}"
assert_eq "[D-07] case 5: no config files exits 0" "0" "${GATE_CODE}"
assert_eq "[D-07] case 5: output is the exact PASSED line with both files absent" \
  "MAVEN CONFIG CHECK: PASSED (${FX5}/maven.config absent, ${FX5}/jvm.config absent)" \
  "${GATE_OUT}"

# ── Case 6: a flag-free maven.config and a 0-byte jvm.config pass as clean ───
FX6="${TMPDIR_ROOT}/case6"
mkdir -p "${FX6}"
printf '%s\n' '-T 1C' > "${FX6}/maven.config"
: > "${FX6}/jvm.config"
run_gate "${FX6}"
assert_eq "[D-07] case 6: flag-free and 0-byte files exit 0" "0" "${GATE_CODE}"
assert_eq "[D-07] case 6: output is the exact PASSED line with both files clean" \
  "MAVEN CONFIG CHECK: PASSED (${FX6}/maven.config clean, ${FX6}/jvm.config clean)" \
  "${GATE_OUT}"

# ── Case 7: a directory that does not exist fails closed (D-01) ──────────────
FX7="${TMPDIR_ROOT}/case7-does-not-exist"
run_gate "${FX7}"
assert_eq "[D-07] case 7: missing directory exits 2, never 0" "2" "${GATE_CODE}"
assert_contains "[D-07] case 7: output says COULD NOT RUN" "MAVEN CONFIG CHECK: COULD NOT RUN" "${GATE_OUT}"
assert_contains "[D-07] case 7: output names the missing path" "${FX7}" "${GATE_OUT}"

# ── Case 8: a NUL byte in the file still names the flag (Phase 151 IN-02) ────
FX8="${TMPDIR_ROOT}/case8"
mkdir -p "${FX8}"
printf -- '-T 1C\0\n-DskipTests\n' > "${FX8}/maven.config"
run_gate "${FX8}"
assert_eq "[IN-02] case 8: maven.config with a NUL byte and -DskipTests exits 1" "1" "${GATE_CODE}"
assert_contains "[IN-02] case 8: output names the flag, not a binary-file notice" "${FX8}/maven.config: -DskipTests" "${GATE_OUT}"

# ── Case 9: `/` as the argument names `/` in its message (Phase 151 IN-03) ───
run_gate "/"
assert_contains "[IN-03] case 9: a directory named / is reported by its name" "(/maven.config" "${GATE_OUT}"

# ── Case 10: each listed spelling is red, with its file and flag on one line ──
RED_N=0

# red_case label file tokens line... — writes the lines into <file> in a fresh directory,
# runs the gate and compares the exit code and the first output line in one assertion.
red_case() {
  local label="$1" file="$2" tokens="$3" dir
  shift 3
  RED_N=$((RED_N + 1))
  dir="${TMPDIR_ROOT}/red${RED_N}"
  mkdir -p "${dir}"
  printf '%s\n' "$@" > "${dir}/${file}"
  run_gate "${dir}"
  assert_eq "[TEST-32] case 10: ${label}" \
    "1 ${dir}/${file}: ${tokens}" \
    "${GATE_CODE} $(head -n 1 <<< "${GATE_OUT}")"
}

red_case "-D and test= on two lines" "maven.config" "-D test=Foo" '-D' 'test=Foo'
red_case "-D and it.test= on two lines" "maven.config" "-D it.test=Foo" '-D' 'it.test=Foo'
red_case "-D test= on one line" "maven.config" "-D test=Foo" '-D test=Foo'
red_case "-D it.test= on one line" "maven.config" "-D it.test=Foo" '-D it.test=Foo'
red_case "-D=test=" "maven.config" "-D=test=Foo" '-D=test=Foo'
red_case "--define=test=" "maven.config" "--define=test=Foo" '--define=test=Foo'
red_case "--define=it.test=" "maven.config" "--define=it.test=Foo" '--define=it.test=Foo'
red_case "--define and test= on two lines" "maven.config" "--define test=Foo" '--define' 'test=Foo'
red_case "--define and it.test= on two lines" "maven.config" "--define it.test=Foo" '--define' 'it.test=Foo'
red_case "--fail-never" "maven.config" "--fail-never" '--fail-never'
red_case "-fail-never" "maven.config" "-fail-never" '-fail-never'
red_case "-fn" "maven.config" "-fn" '-fn'
red_case "maven.test.failure.ignore" "maven.config" "-Dmaven.test.failure.ignore" '-Dmaven.test.failure.ignore'
red_case "maven.test.failure.ignore=true in jvm.config" "jvm.config" \
  "-Dmaven.test.failure.ignore=true" '-Dmaven.test.failure.ignore=true'

# ── Case 11: CRLF line ends, several flags, one report line ───────────────────
FX11="${TMPDIR_ROOT}/case11"
mkdir -p "${FX11}"
printf '%s\r\n' '-T 1C' '-fn' '-D' 'test=Foo' '-DskipTests' > "${FX11}/maven.config"
run_gate "${FX11}"
assert_eq "[TEST-32] case 11: CRLF file reports every flag on one line, without -T 1C" \
  "1 ${FX11}/maven.config: -fn -D test=Foo -DskipTests" \
  "${GATE_CODE} $(head -n 1 <<< "${GATE_OUT}")"

# ── Case 12: tokens that only contain test= or -fn are not reported (D-02, D-03) ──
FX12="${TMPDIR_ROOT}/case12"
mkdir -p "${FX12}"
printf '%s\n' '-Dfoo.latest=1' '-Dfoo-fn=1' > "${FX12}/maven.config"
run_gate "${FX12}"
assert_eq "[TEST-32] case 12: -Dfoo.latest=1 and -Dfoo-fn=1 exit 0" "0" "${GATE_CODE}"
assert_eq "[TEST-32] case 12: output is the exact PASSED line" \
  "MAVEN CONFIG CHECK: PASSED (${FX12}/maven.config clean, ${FX12}/jvm.config absent)" \
  "${GATE_OUT}"

# ── Case 13: a non-UTF-8 byte in a flagged token (red only where tr is locale-bound, macOS) ──
FX13="${TMPDIR_ROOT}/case13"
mkdir -p "${FX13}"
printf -- '-DskipTests=\377\n' > "${FX13}/maven.config"
LC_ALL=en_US.UTF-8 run_gate "${FX13}"
# LC_ALL=C: in a UTF-8 locale BSD grep does not match a line holding that byte.
LC_ALL=C assert_contains "[WR-01] case 13: output names the file and flag beside a non-UTF-8 byte" \
  "${FX13}/maven.config: -DskipTests=" "${GATE_OUT}"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "ci-check-maven-config.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
