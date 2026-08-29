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

# TC_PREAMBLE (WR-07, 84-12): the two routine Testcontainers INFO lines a real run ALWAYS emits
# before anything else, copied VERBATIM from a real captured `mvn -B test
# -Dtest=V13BackfillMigrationIT` run against local Docker (BUILD SUCCESS, Tests run: 1, Failures: 0,
# Errors: 0) — see 84-12-SUMMARY.md for the full capture and the line-for-line diff proving this
# text was copied, not invented.
#
# Why this exists: WR-02's correct insight was that a fixture omitting lines every real log carries
# certifies behaviour that never occurs. That fix added the reactor-wide `Tests run:` line to the
# INFRASTRUCTURE fixtures (f1/f2) only. The assertion-side fixtures below carried NO Testcontainers
# output at all — no logger preamble of any kind — while every real `test-backend` log carries this
# preamble unconditionally, on every run that reaches Testcontainers, healthy or not. That asymmetry
# is exactly why f3 kept passing while the production classifier (before 84-12) returned
# MIXED/INFRASTRUCTURE for the identical real-world case: the suite structurally could not observe
# the CR-01 bug because none of its assertion-side fixtures contained the lines CR-01 was about.
# Prepending this preamble to f3/f4/f5/f8 is what makes that class of regression observable again —
# proven below by reverting INFRA_PATTERN to include the deleted DockerClientProviderStrategy
# alternative and confirming f3 goes RED.
TC_PREAMBLE='10:19:34.271 [main] INFO org.testcontainers.dockerclient.DockerClientProviderStrategy -- Loaded org.testcontainers.dockerclient.UnixSocketClientProviderStrategy from ~/.testcontainers.properties, will try it first
10:19:35.208 [main] INFO org.testcontainers.dockerclient.DockerClientProviderStrategy -- Found Docker environment with local Unix socket (unix:///var/run/docker.sock)'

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
# Carries TC_PREAMBLE (WR-07): a real assertion failure log ALSO carries the Testcontainers INFO
# preamble unconditionally — this fixture must still classify TEST FAILURE with that preamble
# present, which is precisely what CR-01's bug broke in production.
cat > "${WORK}/f3-assertion.log" <<FIX
${TC_PREAMBLE}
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
# Carries TC_PREAMBLE (WR-07): a real clean run ALSO carries this preamble unconditionally — this
# is the exact real-world shape that pre-84-12 returned INFRASTRUCTURE on a fully green build
# (84-12-SUMMARY.md), so this fixture must still yield UNKNOWN with the preamble present.
cat > "${WORK}/f4-clean.log" <<FIX
${TC_PREAMBLE}
[INFO] Tests run: 62, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
FIX
run_subject "${WORK}/f4-clean.log"
# Whole verdict phrase, not a bare "UNKNOWN" substring, for the same reason as f1/f2/f3.
assert_contains "[f4] a clean log yields UNKNOWN — no verdict is manufactured" \
  "CLASSIFICATION: UNKNOWN —" "${OUT}"
assert_eq "[f4] exits 0" "0" "${RC}"

# ── Fixture 5 — both families: infrastructure must be reported FIRST ────────────────────────────
# Carries TC_PREAMBLE (WR-07): a real MIXED-shape log also carries this preamble, ahead of the
# genuine ContainerLaunchException below — the preamble alone must not push the infrastructure
# count any higher than the genuine infra signature already provides.
cat > "${WORK}/f5-mixed.log" <<FIX
${TC_PREAMBLE}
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
#
# Carries TC_PREAMBLE (WR-07): a real log combining an application HTTP 500 with a genuine
# assertion failure also carries the Testcontainers INFO preamble unconditionally.
cat > "${WORK}/f8-http500-assertion.log" <<FIX
${TC_PREAMBLE}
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

# ── Fixture 10 — a genuine test ERROR (thrown exception, Failures: 0, Errors: 1) (WR-05) ────────
# Before 84-12, a test that fails by THROWING (an unexpected NullPointerException, a
# ResponseStatusException, ...) produced Failures: 0 / Errors: 1 and matched neither signature
# family — it fell to UNKNOWN, whose prose named three causes ("compilation, dependency resolution,
# the runner itself") that all excluded the actual one. Combined with CR-01 it was actively
# misclassified as INFRASTRUCTURE. This fixture's shape — the per-class `<<< FAILURE!` summary line
# Failsafe emits even for a pure error, immediately followed by the per-method `<<< ERROR!` line and
# a thrown-exception stack trace naming this project's own package — was copied from a real captured
# log (84-12-SUMMARY.md), not invented; the same shape backs the ASSERT_PATTERN addition's
# `at com\.futbold\.` stack-frame anchor in the subject script.
#
# Carries TC_PREAMBLE (WR-07): the same real capture this fixture's shape came from also carries
# the Testcontainers INFO preamble unconditionally.
cat > "${WORK}/f10-genuine-error.log" <<FIX
${TC_PREAMBLE}
[ERROR] Tests run: 1, Failures: 0, Errors: 1, Skipped: 0, Time elapsed: 23.95 s <<< FAILURE! -- in com.futbold.tournament.V13BackfillMigrationIT
[ERROR] com.futbold.tournament.V13BackfillMigrationIT -- Time elapsed: 23.95 s <<< ERROR!
java.lang.NullPointerException: Cannot invoke "com.futbold.tournament.Tournament.getSquadSize()" because "tournament" is null
	at com.futbold.tournament.V13BackfillMigrationIT.backfillsSquadSizeForExistingTournaments(V13BackfillMigrationIT.java:87)
[INFO] BUILD FAILURE
FIX
run_subject "${WORK}/f10-genuine-error.log"
assert_contains "[f10] a genuine test error (Failures: 0, Errors: 1, a thrown exception) classified TEST FAILURE, not UNKNOWN" \
  "CLASSIFICATION: TEST FAILURE —" "${OUT}"
assert_eq "[f10] exits 0" "0" "${RC}"
echo

print_results
verify_own_assertion_count "ci-classify-backend-failure.test.sh"
if [ "${FAIL_COUNT}" -gt 0 ] || [ "${SELF_CHECK_FAILED}" -ne 0 ]; then
  echo
  echo "The classifier is what tells a reader of a red backend build whether to re-run (D-04"
  echo "infrastructure) or to fix a test. A failure here means that verdict cannot be trusted."
  exit 1
fi
echo "=== CI-CLASSIFY-BACKEND-FAILURE PASSED ==="
