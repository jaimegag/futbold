#!/usr/bin/env bash
set -euo pipefail

# ci-classify-backend-failure.sh — reads a captured maven log from a FAILED backend test run and
# states, in one greppable line, whether the cause was container infrastructure or a real test
# assertion.
#
# Why this exists (D-06): binding Failsafe put Testcontainers on the critical path of BOTH deploy
# gates. On 2026-08-24 the seven ITs were run three times against an unchanged tree: one run passed
# 62/62, one failed ALL seven at `ryuk` container create (Docker Status 500), and one lost a single
# class to a `postgres:16` startup timeout after 115s. In the ryuk run every class died identically
# in under 1.6s, before any Postgres container was attempted — a wedged daemon that reads exactly
# like seven broken tests. On CI that is a red deploy gate and an engineer chasing a phantom.
#
# What this script IS: a reporter. It adds information to an already-red job.
# What this script is NOT: a gate, and NOT a retry. D-06 explicitly rejected a retry in its place —
# a retry can mask a genuine regression, and the real problem was never the redness, it was that
# infrastructure errors were indistinguishable from test errors. Fix the diagnosis, not the symptom.
#
# Implements: D-06 (with D-05, the ryuk env line, in the same workflow edit)
# Context: .planning/phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md § <measurements>

# ── Fail closed on our own input ──────────────────────────────────────────────
# A classifier that silently reports nothing because it was handed a wrong path is the same class
# of defect this phase closes: a check that verified nothing, reporting no problem.
if [ "$#" -lt 1 ]; then
  echo "ci-classify-backend-failure.sh: no log path given (usage: $0 <maven-log>)" >&2
  exit 2
fi

LOG_PATH="$1"

if [ ! -f "${LOG_PATH}" ]; then
  echo "ci-classify-backend-failure.sh: log file does not exist: ${LOG_PATH}" >&2
  echo "  The maven step should have tee'd its combined output here. If that step changed," >&2
  echo "  this classifier is now pointed at a stale path and is reporting on nothing." >&2
  exit 3
fi

if [ ! -r "${LOG_PATH}" ]; then
  echo "ci-classify-backend-failure.sh: log file is not readable: ${LOG_PATH}" >&2
  exit 4
fi

# ── Signature families ────────────────────────────────────────────────────────
# INFRASTRUCTURE: the container layer never came up. Patterns are the two shapes measured on
# 2026-08-24 plus close relatives, not invented strings.
#
# The bare `InternalServerErrorException` and bare `Status 500` alternatives were DELETED here
# (WR-03). The backend itself throws INTERNAL_SERVER_ERROR in five places (R2StorageService.java,
# LocalStorageService.java, PlayerService.java), so a genuine assertion failure whose log happens
# to mention "Status 500" was misrouted to "re-run" -- a defect a re-run will never fix. The
# replacement anchors the token to the docker-java context it was actually measured in: the
# colon-qualified form the f1 fixture itself carries, plus the docker-java exception package
# prefix as its own alternative. See 84-REVIEW.md § WR-03 for the reproduction.
#
# `DockerClientProviderStrategy`, `RyukResourceReaper`, and the bare `testcontainers/ryuk` image
# token were DELETED here (CR-01, 84-12). All three are SLF4J logger names / image names that
# Testcontainers logs at INFO on every run that reaches it -- healthy or not, and independent of
# TESTCONTAINERS_RYUK_DISABLED. Measured on a real, unmodified, genuinely GREEN
# `mvn -B test -Dtest=V13BackfillMigrationIT` capture (BUILD SUCCESS, Tests run: 1, Failures: 0,
# Errors: 0): the pre-fix pattern hit this healthy log 6 times, 2 of which (the two
# DockerClientProviderStrategy lines) are independent of the reaper setting and so survive on CI.
# `INFRA_HITS >= 2` was therefore an invariant of every backend run that reaches Testcontainers --
# a genuine regression appended to that same capture classified `MIXED — INFRASTRUCTURE first ...
# re-run, do NOT quarantine`, and a genuine thrown-exception error appended to it classified outright
# `INFRASTRUCTURE`. Both reproductions, verbatim, are in 84-12-SUMMARY.md.
#
# Every SURVIVING alternative below was individually re-verified to contribute ZERO hits against
# that same real green capture, and the family as a whole was re-verified to still classify a real,
# independently-captured infrastructure failure (a bogus Ryuk image tag forcing a genuine
# ContainerFetchException/NotFoundException, never a hand-written fixture) as INFRASTRUCTURE. The
# review's own suggested replacement text was NOT pasted verbatim: it carried an alternative
# (`Could not find a valid Docker environment.*DockerClientProviderStrategy`) that is fully
# subsumed by the bare `Could not find a valid Docker environment` alternative already present in
# this same expression -- adopting it would have shipped a dead branch. See 84-REVIEW-GAPS.md § CR-01.
readonly INFRA_PATTERN='ContainerLaunchException|Could not start container|Container startup failed|Timed out waiting for container port|dockerjava\.api\.exception|InternalServerErrorException: Status 500|Could not find a valid Docker environment'

# ASSERTION: the tests ran and something under test was wrong.
# The `Tests run:.*Errors: [1-9]` alternative was DELETED here (WR-02). Every real Failsafe run —
# including a pure container-infrastructure failure — emits a per-class and summary `Tests run: N,
# Failures: 0, Errors: N` line, because a container-startup failure surfaces to Failsafe as an
# error, not a failure. Keeping that alternative made both signature families match on EVERY real
# log, so the verdict was always MIXED and the plain INFRASTRUCTURE verdict was unreachable in
# production. A cascaded error count is not assertion evidence; only a non-zero Failures count is.
# See 84-REVIEW.md § WR-02 for the reproduction.
#
# `^[[:space:]]*at com\.futbold\.` was ADDED here (WR-05, 84-12; tightened to a real per-line
# leading-whitespace anchor at 84-REVIEW round 4 IN-01). A test that fails by THROWING (an
# unexpected NullPointerException, a ResponseStatusException, ...) produces `Failures: 0, Errors: 1`
# and none of the tokens above -- it matched neither family and fell through to UNKNOWN, whose prose
# then named three causes that excluded the real one. The fix is a genuine per-line stack-FRAME
# anchor, not a class-name mention: `^[[:space:]]*at com\.futbold\.` only matches a line that STARTS
# (after optional leading whitespace, matching the real `\tat ...` indentation Java stack traces use)
# with `at com.futbold.` -- i.e. an actual frame -- which can only appear once the test's own method
# (or the code it calls) is executing, requiring Testcontainers/Failsafe setup to have already
# succeeded. (Before this tightening the pattern was the bare substring `at com\.futbold\.` with no
# position requirement, which happened to still classify every case in this repo correctly because
# no captured log here contains that substring outside a real leading-whitespace frame line -- but
# it would also have matched a prose line merely mentioning "at com.futbold." for unrelated reasons,
# which the header comment's "stack-FRAME anchor" wording claimed was impossible. Re-verified against
# fixture 10's real captured frame line (`\tat com.futbold.tournament.V13BackfillMigrationIT...`)
# by re-running `ci-classify-backend-failure.test.sh` end to end after the tightening: unchanged
# `23 passed, 0 failed`.) A container-startup failure's stack trace never contains a `com.futbold`
# frame at all, because the exception is thrown from inside `TestcontainersExtension`/
# `GenericContainer` before any project code runs -- verified against a real, independently-captured
# infrastructure failure (the same
# ContainerFetchException capture used for INFRA_PATTERN above): zero `at com\.futbold\.` frames
# anywhere in it, despite the log mentioning the `com.futbold...IT` CLASS NAME four times on
# non-stack-frame lines. Matching on the class-name mention alone (the review's first suggested
# alternative, `<<< ERROR!.*com\.futbold`) was considered and rejected: Failsafe's own per-method
# line for a genuine infrastructure failure is `[ERROR] com.futbold....IT -- Time elapsed: N s <<<
# ERROR!` -- the class name appears BEFORE the marker on that line in both a real test error and a
# real infra error, so anchoring the ORDER the other way round only works by the accident of one
# capture's line layout, not by construction. The stack-frame anchor is the only one of the two
# proven, in both directions, against real captures. See 84-REVIEW-GAPS.md § WR-05 and
# 84-12-SUMMARY.md for both reproductions.
readonly ASSERT_PATTERN='Tests run:.*Failures: [1-9]|AssertionError|org\.opentest4j|ComparisonFailure|expected:.*but was:|^[[:space:]]*at com\.futbold\.'

INFRA_HITS="$(grep -cE "${INFRA_PATTERN}" "${LOG_PATH}" || true)"
ASSERT_HITS="$(grep -cE "${ASSERT_PATTERN}" "${LOG_PATH}" || true)"

# sanitise_evidence (IN-04): a line copied verbatim out of the maven log can begin with a
# GitHub Actions workflow-command marker (`::error::`, `::add-mask::`, ...). Echoed unmodified
# into a step's stdout, the runner interprets that leading `::` as a command rather than
# displaying it. Neutralise only the LEADING marker -- a workflow command is only recognised at
# the start of a line -- by inserting a space between the two colons; the substantive text after
# the marker is left untouched, and the caller's `head -5` bound and four-space indent are
# unaffected (this function sits upstream of both, changing only how a line renders).
sanitise_evidence() {
  sed -E 's/^([[:space:]]*)::/\1: :/'
}
# The GITHUB_STEP_SUMMARY mirror below does NOT need the same treatment: it emits only the
# verdict string and two integer counts, never a raw log line, so there is no evidence excerpt
# there to sanitise.

# ── Verdict ───────────────────────────────────────────────────────────────────
# MIXED reports infrastructure FIRST: a dead daemon cascades into every class, so its assertion-
# shaped fallout is a symptom, not an independent finding.
if [ "${INFRA_HITS}" -gt 0 ] && [ "${ASSERT_HITS}" -gt 0 ]; then
  VERDICT="MIXED — INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)"
elif [ "${INFRA_HITS}" -gt 0 ]; then
  VERDICT="INFRASTRUCTURE — container/Docker layer failed, NOT a test defect"
elif [ "${ASSERT_HITS}" -gt 0 ]; then
  VERDICT="TEST FAILURE — a real assertion failed"
else
  VERDICT="UNKNOWN — neither an infrastructure nor an assertion signature matched"
fi

emit() {
  echo ""
  echo "=============================================================="
  echo " BACKEND FAILURE CLASSIFICATION: ${VERDICT}"
  echo "=============================================================="
  echo "  infrastructure signature matches: ${INFRA_HITS}"
  echo "  assertion signature matches:      ${ASSERT_HITS}"
  echo ""

  if [ "${INFRA_HITS}" -gt 0 ]; then
    echo "  --- infrastructure evidence (first 5) ---"
    grep -E "${INFRA_PATTERN}" "${LOG_PATH}" | head -5 | sanitise_evidence | sed 's/^/    /' || true
    echo ""
    echo "  This is the measured flakiness from 84-CONTEXT.md, not a broken test."
    echo "  Per D-04: re-run. Do NOT quarantine an IT for a container-startup failure."
    echo ""
  fi

  if [ "${ASSERT_HITS}" -gt 0 ]; then
    echo "  --- assertion evidence (first 5) ---"
    grep -E "${ASSERT_PATTERN}" "${LOG_PATH}" | head -5 | sanitise_evidence | sed 's/^/    /' || true
    echo ""
    echo "  A real test failed. Fix the code or the test; a re-run will not help."
    echo ""
  fi

  if [ "${INFRA_HITS}" -eq 0 ] && [ "${ASSERT_HITS}" -eq 0 ]; then
    echo "  Neither signature family matched. The build failed for some other reason"
    echo "  (compilation, dependency resolution, the runner itself, or a test error whose"
    echo "  exception type/stack shape is not in the pattern set above). Read the log directly:"
    echo "    ${LOG_PATH}"
    echo ""
  fi
}

emit

# Mirror the verdict onto the run summary page so it is not buried in step output.
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "### Backend failure classification"
    echo ""
    echo "**${VERDICT}**"
    echo ""
    echo "- infrastructure signature matches: \`${INFRA_HITS}\`"
    echo "- assertion signature matches: \`${ASSERT_HITS}\`"
  } >> "${GITHUB_STEP_SUMMARY}"
fi

# Exit 0 after any successful classification. The job is ALREADY red from the maven step; a second
# red step would add noise without adding information. This script's teeth come from its fixture
# suite, not from its exit code.
exit 0
