#!/usr/bin/env bash
set -euo pipefail

# ci-classify-backend-failure.test.sh — behavioural suite for scripts/ci-classify-backend-failure.sh,
# the D-06 reporter that tells a reader of a red backend build whether the cause was container
# infrastructure or a real test assertion.
#
# Why this suite exists: a gate whose red path has never been exercised is indistinguishable from a
# gate that cannot go red. That is this repo's stated reason for ci-verify-backend-origin.test.sh and
# it applies identically here — the classifier only earns trust if every verdict it can emit has been
# observed against a log.
#
# It invokes the REAL, UNMODIFIED script by its repo path. No copy, no reimplementation of the
# pattern sets: a suite that restated the logic would pass while the shipped script was broken.
#
# ── What this suite deliberately does NOT prove ───────────────────────────────────────────────
# It does NOT prove the pattern set covers every failure shape the real Docker daemon and
# Testcontainers can produce. It proves the classification logic GIVEN a log — not that a future log
# will contain a recognised signature. That gap is exactly why the UNKNOWN verdict exists, and why
# the operator's live CI dispatch in 84-04 is the complementary evidence.
#
# Fixtures 1 and 2 encode failure shapes MEASURED on 2026-08-24 (84-CONTEXT.md § <measurements>),
# not invented strings.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

cd "${REPO_ROOT}"

readonly SUBJECT="scripts/ci-classify-backend-failure.sh"

WORK="$(mktemp -d "${TMPDIR:-/tmp}/gsd-classify-XXXXXX")"
cleanup() { rm -rf "${WORK}"; }
trap cleanup EXIT

echo "=== ci-classify-backend-failure.test.sh ==="
echo

assert_file_exists "[subject] the real classifier script exists at its repo path" "${SUBJECT}"

# run_subject <fixture> -> sets OUT and RC; never pipes the subject (exit code must be the subject's)
#
# Invokes the subject with a plain `bash`, matching every other suite in this directory
# (seed-demo.test.sh, db-import-local.test.sh, deploy-cloudrun-resolution.test.sh,
# ci-verify-backend-origin.test.sh, csv-cleanup.test.sh). The previous form fell back to the
# developer's LOGIN shell via the SHELL environment variable when unset, not the interpreter
# running the suite -- on a box whose login shell is zsh a `#!/usr/bin/env bash` subject was
# silently run under zsh locally while a GitHub runner ran it under bash, exercising two
# different interpreters for the same claim (WR-04).
run_subject() {
  set +e
  OUT="$(bash "${SUBJECT}" "$1" 2>&1)"
  RC=$?
  set -e
}

# ── Fixture 1 — the run-2 shape: ryuk create -> Docker HTTP 500, every class down, no postgres ──
# Carries the reactor-wide `Tests run:` summary line a real Failsafe run ALWAYS emits, even on a
# pure infrastructure failure (WR-02) — omitting it certified behavior that never occurs in
# production. Failures: 0 is the load-bearing part: container startup never produces a Failures
# count, only an Errors count, which is exactly why ASSERT_PATTERN now requires Failures.
cat > "${WORK}/f1-ryuk.log" <<'FIX'
[ERROR] com.futbold.playerview.PlayerViewControllerIT -- Time elapsed: 21.24 s <<< ERROR!
org.testcontainers.containers.ContainerLaunchException: Container startup failed for image testcontainers/ryuk:0.11.0
	at org.testcontainers.utility.RyukResourceReaper.maybeStart(RyukResourceReaper.java:78)
	at org.testcontainers.utility.RyukResourceReaper.init(RyukResourceReaper.java:42)
Caused by: com.github.dockerjava.api.exception.InternalServerErrorException: Status 500:
[ERROR] com.futbold.match.MatchControllerIT -- Time elapsed: 0.112 s <<< ERROR!
org.testcontainers.containers.ContainerLaunchException: Container startup failed for image testcontainers/ryuk:0.11.0
[ERROR] Tests run: 62, Failures: 0, Errors: 62, Skipped: 0
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f1-ryuk.log"
# Whole verdict phrase, NOT a bare "INFRASTRUCTURE" substring — the MIXED banner also contains
# that substring ("...INFRASTRUCTURE first, then assertions..."), so a substring needle here
# would pass unchanged even if the classifier only ever emitted MIXED (WR-02's actual defect).
assert_contains "[f1] realistic ryuk log with Failsafe summary lines classified INFRASTRUCTURE, not MIXED" \
  "CLASSIFICATION: INFRASTRUCTURE —" "${OUT}"
assert_eq "[f1] classifier exits 0 (it reports on an already-red job, it is not a second gate)" "0" "${RC}"

# ── Fixture 2 — the run-3 shape: postgres:16 startup retries exhausted, SIX classes pass ────────
# The case most likely to be misread as a broken test: most classes pass, one "fails". Carries the
# run's failing reactor-wide summary line (Failures: 0, Errors: 1) alongside the two passing
# per-class lines it already had (WR-02).
cat > "${WORK}/f2-postgres.log" <<'FIX'
[INFO] Tests run: 11, Failures: 0, Errors: 0, Skipped: 0 -- in com.futbold.playerview.PlayerViewControllerIT
[INFO] Tests run: 15, Failures: 0, Errors: 0, Skipped: 0 -- in com.futbold.tournament.TournamentControllerIT
[ERROR] com.futbold.match.MatchControllerIT -- Time elapsed: 115.5 s <<< ERROR!
org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16
Caused by: org.rnorth.ducttape.RetryCountExceededException: Retry limit hit with exception
[ERROR] Tests run: 41, Failures: 0, Errors: 1, Skipped: 0
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f2-postgres.log"
assert_contains "[f2] realistic postgres-timeout log with Failsafe summary lines classified INFRASTRUCTURE, not MIXED" \
  "CLASSIFICATION: INFRASTRUCTURE —" "${OUT}"
assert_eq "[f2] exits 0" "0" "${RC}"

# ── Fixture 3 — a real assertion failure ───────────────────────────────────────────────────────
cat > "${WORK}/f3-assertion.log" <<'FIX'
[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE! -- in com.futbold.stats.AggregateStatsControllerIT
[ERROR] AggregateStatsControllerIT.multiTournament_returnsCombinedTotals:212
org.opentest4j.AssertionFailedError:
expected: 999L
 but was: 2L
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f3-assertion.log"
# Whole verdict phrase, not a bare "TEST FAILURE" substring, for the same reason as f1/f2.
assert_contains "[f3] a genuine assertion failure classified TEST FAILURE" \
  "CLASSIFICATION: TEST FAILURE —" "${OUT}"
assert_eq "[f3] exits 0" "0" "${RC}"

# ── Fixture 4 — a clean run: the classifier must NOT manufacture a verdict ──────────────────────
cat > "${WORK}/f4-clean.log" <<'FIX'
[INFO] Tests run: 62, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
FIX
run_subject "${WORK}/f4-clean.log"
# Whole verdict phrase, not a bare "UNKNOWN" substring, for the same reason as f1/f2/f3.
assert_contains "[f4] a clean log yields UNKNOWN — no verdict is manufactured" \
  "CLASSIFICATION: UNKNOWN —" "${OUT}"
assert_eq "[f4] exits 0" "0" "${RC}"

# ── Fixture 5 — both families: infrastructure must be reported FIRST ────────────────────────────
cat > "${WORK}/f5-mixed.log" <<'FIX'
org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16
[ERROR] Tests run: 9, Failures: 2, Errors: 0, Skipped: 0 <<< FAILURE! -- in com.futbold.match.MatchControllerIT
org.opentest4j.AssertionFailedError: expected: <3> but was: <1>
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f5-mixed.log"
assert_contains "[f5] both families present classified MIXED" "MIXED" "${OUT}"
assert_contains "[f5] MIXED names INFRASTRUCTURE first (a dead daemon cascades into every class)" \
  "INFRASTRUCTURE first" "${OUT}"
assert_eq "[f5] exits 0" "0" "${RC}"

# ── Fixture 6 — fail closed on unreadable input ────────────────────────────────────────────────
run_subject "${WORK}/does-not-exist.log"
assert_contains "[f6] a missing log names the path it was handed" "does-not-exist.log" "${OUT}"
if [ "${RC}" -ne 0 ]; then
  echo "  PASS: [f6] a missing log exits NON-ZERO (fails closed — silently reporting nothing on a"
  echo "        wrong path is the same defect class this phase closes)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [f6] a missing log exited 0 — the classifier does not fail closed"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# no-argument form must also fail closed
set +e
NOARG_OUT="$(bash "${SUBJECT}" 2>&1)"; NOARG_RC=$?
set -e
assert_eq "[f6] invoked with no argument at all, exits non-zero (2)" "2" "${NOARG_RC}"
assert_contains "[f6] the no-argument form prints a usage line" "usage:" "${NOARG_OUT}"

# ── Bounded evidence: a log with many matches must not be reproduced wholesale ──────────────────
{ for i in $(seq 1 60); do
    echo "org.testcontainers.containers.ContainerLaunchException: Container startup failed line ${i}"
  done
  echo "[INFO] BUILD FAILURE"
} > "${WORK}/f7-many.log"
run_subject "${WORK}/f7-many.log"
EVIDENCE_LINES="$(printf '%s\n' "${OUT}" | grep -c 'Container startup failed line' || true)"
if [ "${EVIDENCE_LINES}" -le 10 ]; then
  echo "  PASS: [bounded] 60 matching lines produced ${EVIDENCE_LINES} evidence line(s), not the whole log"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [bounded] evidence excerpt reproduced ${EVIDENCE_LINES} lines — it must stay bounded"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
echo

# ── Fixture 8 — an application HTTP 500 alongside a real assertion failure (WR-03) ───────────────
# The backend itself throws INTERNAL_SERVER_ERROR in five places (R2StorageService.java,
# LocalStorageService.java, PlayerService.java). A bare "Status 500" token in ordinary application
# prose is NOT docker-java evidence -- this is the review's exact reproduction of the misrouting.
cat > "${WORK}/f8-http500-assertion.log" <<'FIX'
Status 500 returned by GlobalExceptionHandler
[ERROR] Tests run: 4, Failures: 1, Errors: 0
org.opentest4j.AssertionFailedError
FIX
run_subject "${WORK}/f8-http500-assertion.log"
assert_contains "[f8] an application HTTP 500 alongside a real assertion failure classified TEST FAILURE, not infrastructure" \
  "CLASSIFICATION: TEST FAILURE —" "${OUT}"
assert_eq "[f8] exits 0" "0" "${RC}"

# ── Fixture 9 — an evidence line beginning with a GitHub Actions workflow-command marker (IN-04) ─
# Up to five matched log lines are echoed verbatim into the runner's step log. A line beginning
# with "::" would otherwise be interpreted as a workflow command rather than displayed.
cat > "${WORK}/f9-workflow-command.log" <<'FIX'
::error::org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f9-workflow-command.log"
if printf '%s\n' "${OUT}" | grep -qE '^[[:space:]]*::error::'; then
  echo "  FAIL: [f9] an evidence line carrying a workflow-command marker is rendered inert in step output"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  echo "  PASS: [f9] an evidence line carrying a workflow-command marker is rendered inert in step output"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
assert_contains "[f9] the sanitised evidence line still carries its substantive text" \
  "ContainerLaunchException: Container startup failed for image postgres:16" "${OUT}"
echo

print_results
if [ "${FAIL_COUNT}" -gt 0 ]; then
  echo
  echo "The classifier is what tells a reader of a red backend build whether to re-run (D-04"
  echo "infrastructure) or to fix a test. A failure here means that verdict cannot be trusted."
  exit 1
fi
echo "=== CI-CLASSIFY-BACKEND-FAILURE PASSED ==="
