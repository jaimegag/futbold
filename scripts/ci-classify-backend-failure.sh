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
readonly INFRA_PATTERN='ContainerLaunchException|Could not start container|Container startup failed|Timed out waiting for container port|RyukResourceReaper|testcontainers/ryuk|dockerjava\.api\.exception|InternalServerErrorException: Status 500|Could not find a valid Docker environment|DockerClientProviderStrategy'

# ASSERTION: the tests ran and something under test was wrong.
# The `Tests run:.*Errors: [1-9]` alternative was DELETED here (WR-02). Every real Failsafe run —
# including a pure container-infrastructure failure — emits a per-class and summary `Tests run: N,
# Failures: 0, Errors: N` line, because a container-startup failure surfaces to Failsafe as an
# error, not a failure. Keeping that alternative made both signature families match on EVERY real
# log, so the verdict was always MIXED and the plain INFRASTRUCTURE verdict was unreachable in
# production. A cascaded error count is not assertion evidence; only a non-zero Failures count is.
# See 84-REVIEW.md § WR-02 for the reproduction.
readonly ASSERT_PATTERN='Tests run:.*Failures: [1-9]|AssertionError|org\.opentest4j|ComparisonFailure|expected:.*but was:'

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
    echo "  (compilation, dependency resolution, the runner itself). Read the log directly:"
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
