#!/usr/bin/env bash
set -euo pipefail

# ci-check-maven-config.sh — fail-closed gate: exits non-zero when a `maven.config` or
# `jvm.config` file in backend/.mvn/ carries a flag that skips tests or hides their
# failures.
#
# Why this exists: Maven 3.9 reads `backend/.mvn/maven.config` as default CLI arguments
# and `backend/.mvn/jvm.config` as options for Maven's own JVM, on every build. A skip
# flag in either file therefore rides along on CI's pinned `./mvnw --batch-mode verify`
# without changing its `run:` text, and Failsafe short-circuits before `failIfNoTests`
# can fire: BUILD SUCCESS over zero tests. `--fail-never`, `-fn` and
# `maven.test.failure.ignore` do run the tests and still report BUILD SUCCESS when they
# fail. This closes IN-03 from the Phase 146 code review. Outside contributors (the repo
# going public) are what clear calibration rule 1 for it: a merged outside change or a
# hurried edit could put the flag there.
#
# Usage: ci-check-maven-config.sh [mvn-dir]
#   mvn-dir defaults to backend/.mvn, resolved from this script's own location, so the
#   result never depends on the caller's cwd. The test suite points it at fixtures.
# Exit codes: 0 PASSED, 1 FOUND a flag, 2 COULD NOT RUN (never a silent pass).
#
# What is matched, in any capitalisation: a token holding `skip`,
# `failIfNoSpecifiedTests`, `maven.test.failure.ignore` or `--fail-never` (also
# `-fail-never`); `-fn` as a whole token; and `test=` or `it.test=` after `-D` or
# `--define`, joined directly, by `=`, by a space or by a line break. A false reject beats
# a false accept on this gate (Phase 151 D-04), so `-Dmaven.test.failure.ignore=false`
# and `-Dcheckstyle.skip` red too. Any later spelling is accepted (Phase 155 D-06).
#
# What this script deliberately does NOT do: read pom.xml (POM-SKIP-PROPERTY in
# scripts/__tests__/failsafe-binding.test.sh owns that), inspect a local invocation or
# ~/.m2/settings.xml, strip comments (so a flag in a `#` line also reds; Maven drops such
# a line from maven.config but not from jvm.config), or parse argument quoting.
#
# Implements: D-01, D-04, D-05, D-06 (Phase 151, TEST-31); D-01 to D-06 (Phase 155,
# TEST-32)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

# Matched against a file already joined into one line, so a space is the only separator.
# First branch: a token that skips tests or hides their failures, or `-D`/`--define`
# followed by `test=`/`it.test=`. Second: `-fn` as a whole token only.
PATTERN='[^ ]*(skip|failifnospecifiedtests|maven\.test\.failure\.ignore|-fail-never|(-d|-define)[ =]?(it\.)?test=)[^ ]*|(^| )-fn( |$)'

if [[ "$#" -gt 1 ]]; then
  echo "MAVEN CONFIG CHECK: COULD NOT RUN (usage: ci-check-maven-config.sh [mvn-dir])"
  exit 2
fi

if [[ "$#" -eq 1 ]]; then
  MVN_DIR="${1%/}"
  # `/` stripped of its trailing slash is empty; keep it as `/` so messages name it.
  [[ -n "${MVN_DIR}" ]] || MVN_DIR="/"
else
  MVN_DIR="${REPO_ROOT}/backend/.mvn"
fi

if [[ ! -d "${MVN_DIR}" ]]; then
  echo "MAVEN CONFIG CHECK: COULD NOT RUN (directory not found: ${MVN_DIR})"
  exit 2
fi

# display_path path — strips a leading "<repo root>/" so the default run prints
# backend/.mvn/maven.config, while a fixture directory prints as given.
display_path() {
  local p="$1"
  printf '%s' "${p#"${REPO_ROOT}/"}"
}

FOUND=0
LAST_STATUS=""

# check_file name — D-05: one check over two filenames, same pattern. Sets LAST_STATUS
# to absent or clean; prints one `<path>: <tokens>` line (D-06) and sets FOUND for a
# file with a match. The whole content is read as one line and nothing is skipped, so a
# flag split over lines is still seen.
check_file() {
  local name="$1" path shown text hits rc joined
  path="${MVN_DIR%/}/${name}"
  shown="$(display_path "${path}")"

  if [[ ! -f "${path}" ]]; then
    LAST_STATUS="absent"
    return 0
  fi
  if [[ ! -r "${path}" ]]; then
    echo "MAVEN CONFIG CHECK: COULD NOT RUN (cannot read ${shown})"
    exit 2
  fi

  # Every run of whitespace and NUL bytes becomes one space. tr reads the file on its own,
  # apart from grep, so a failed read can never pass as "no match". LC_ALL=C lets BSD tr
  # through a byte that is not valid UTF-8.
  text="$(LC_ALL=C tr -s '[:space:]\000' ' ' < "${path}")" || {
    echo "MAVEN CONFIG CHECK: COULD NOT RUN (cannot read ${shown})"
    exit 2
  }

  # grep exit 0 = match, 1 = no match, anything else = error (fail closed). `-a` keeps a
  # byte grep calls binary from turning the line into "Binary file". The text is piped,
  # not a here-string: a here-string that cannot open its temp file exits 1, "no match".
  hits="$(printf '%s' "${text}" | LC_ALL=C grep -aoiE -e "${PATTERN}")" && rc=0 || rc=$?
  if [[ "${rc}" -eq 0 ]]; then
    joined="$(printf '%s\n' "${hits}" | LC_ALL=C tr -s '\n ' ' ')"
    joined="${joined# }"
    joined="${joined% }"
    echo "${shown}: ${joined}"
    FOUND=1
    LAST_STATUS="found"
  elif [[ "${rc}" -eq 1 ]]; then
    LAST_STATUS="clean"
  else
    echo "MAVEN CONFIG CHECK: COULD NOT RUN (grep exit ${rc} on ${shown})"
    exit 2
  fi
}

check_file "maven.config"
MAVEN_STATUS="${LAST_STATUS}"
check_file "jvm.config"
JVM_STATUS="${LAST_STATUS}"

if [[ "${FOUND}" -eq 1 ]]; then
  echo "MAVEN CONFIG CHECK: FOUND flag(s) above that skip tests or hide their failures; Maven applies these files to every build, including CI's verify. Remove them."
  exit 1
fi

echo "MAVEN CONFIG CHECK: PASSED ($(display_path "${MVN_DIR%/}/maven.config") ${MAVEN_STATUS}, $(display_path "${MVN_DIR%/}/jvm.config") ${JVM_STATUS})"
exit 0
