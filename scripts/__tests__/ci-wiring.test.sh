#!/usr/bin/env bash
set -euo pipefail

# ci-wiring.test.sh — DB-free static enforcement that every scripts/__tests__/*.test.sh
# suite on disk is actually invoked, in both CI workflows, and stays wired over time.
#
# Why this suite exists: the static wiring assertions asserted here used to live inside
# db-migration.integration.test.sh, behind that suite's Docker preflight (see
# db-migration.integration.test.sh's "Preflight 2 — Docker" block). That preflight exits 0
# locally without Docker, which means the wiring assertions never ran on a developer's
# machine unless Docker happened to be running — and that is exactly how the "five
# orphaned suites" drift (D-01) survived four days unnoticed: the roadmap said "five
# suites on disk" the same week there were seven, and nothing local would have caught it.
# In this new home the full assertion set runs on every local invocation, Docker or not.
#
# What this suite deliberately does NOT cover: it proves every suite is *invoked* by a
# named CI step in both workflows — not that the suite *passes*, and not that the two
# workflow files are otherwise byte-identical outside the test-scripts job. Whether a
# wired suite's own assertions are correct is that suite's own concern.
#
# Decision ids implemented here: D-05 (this suite exists and is DB-free), D-06 (the
# anti-circularity backstop lives in a sibling suite — see db-migration.integration.test.sh),
# D-07 (the four enumeration properties: invocation-set parity, executability, _helpers.sh
# mode/non-invocation, step-name parity).
#
# 80-03 widening (D-13): this suite now ALSO pins static properties of the Cloud Run
# `deploy` job's fail-closed gates, not only the `test-scripts` job's suite invocations —
# specifically that the extracted scripts/ci-verify-backend-origin.sh gate cannot silently
# drift away from the workflow step that calls it (exact invocation path, subject-file
# existence, every env key the script requires, step ordering ahead of any docker build).
# Treat the [D-13] block below as in-scope for this suite, not a misplaced addition.
#
# No env-hygiene `unset ...` block here (contrast db-migration.integration.test.sh and
# seed-demo.test.sh): this suite invokes no subject script and touches no database, so
# there is nothing an operator's exported env vars could redirect.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

readonly CI_RAILWAY="${REPO_ROOT}/.github/workflows/ci-railway.yml"
readonly CI_CLOUDRUN="${REPO_ROOT}/.github/workflows/ci-cloudrun.yml"

# assert_grep_regex label pattern file — like assert_grep but for an
# extended-regex pattern. Needed to prove a `needs:` array *includes*
# `test-scripts` regardless of exact array formatting/whitespace/ordering of
# the other entries — a literal fixed-string match (assert_grep) would be
# brittle against reasonable reformatting of the same array.
assert_grep_regex() {
  local label="$1" pattern="$2" file="$3"
  if grep -Eq "${pattern}" "${file}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        regex not found: ${pattern}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

echo ""
echo "[D-08] CI wiring: asserting test-scripts is a real, re-checked gate in both workflows..."
assert_file_exists "[D-08] .github/workflows/ci-railway.yml exists" "${CI_RAILWAY}"
assert_file_exists "[D-08] .github/workflows/ci-cloudrun.yml exists" "${CI_CLOUDRUN}"

assert_grep "[D-08] ci-railway.yml declares a test-scripts job" "test-scripts:" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job checks psql --version" "psql --version" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job checks pg_dump --version" "pg_dump --version" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job invokes the integration test" \
  "bash scripts/__tests__/db-migration.integration.test.sh" "${CI_RAILWAY}"
assert_grep_regex "[D-08] ci-railway.yml deploy job's needs includes test-scripts" \
  'needs:[^]]*test-scripts' "${CI_RAILWAY}"

assert_grep "[D-08] ci-cloudrun.yml declares a test-scripts job" "test-scripts:" "${CI_CLOUDRUN}"
assert_grep "[D-08] ci-cloudrun.yml test-scripts job checks psql --version" "psql --version" "${CI_CLOUDRUN}"
assert_grep "[D-08] ci-cloudrun.yml test-scripts job checks pg_dump --version" "pg_dump --version" "${CI_CLOUDRUN}"
assert_grep "[D-08] ci-cloudrun.yml test-scripts job invokes the integration test" \
  "bash scripts/__tests__/db-migration.integration.test.sh" "${CI_CLOUDRUN}"
assert_grep_regex "[D-08] ci-cloudrun.yml deploy job's needs includes test-scripts" \
  'needs:[^]]*test-scripts' "${CI_CLOUDRUN}"

# ── CI wiring assertions (GAP-1) ──────────────────────────────────────────────────
# [D-08]'s block above proves the db-migration integration test is wired into CI,
# but has no equivalent assertion for confirm-target.test.sh — the suite whose
# [D-09] anti-re-inlining structural assertions are the entire enforcement
# mechanism behind OPS-10's "guard exists in exactly one place" guarantee. This
# assertion deliberately lives HERE (not inside confirm-target.test.sh itself):
# a suite asserting its own CI presence is circular — if the CI step invoking it
# is deleted, its self-assertion never runs either. Living in this sibling suite
# means deleting the confirm-target CI step causes THIS suite to fail loudly.
assert_grep "[D-08] ci-railway.yml test-scripts job invokes the confirm-target guard test" \
  "bash scripts/__tests__/confirm-target.test.sh" "${CI_RAILWAY}"
assert_grep "[D-08] ci-cloudrun.yml test-scripts job invokes the confirm-target guard test" \
  "bash scripts/__tests__/confirm-target.test.sh" "${CI_CLOUDRUN}"

# ── CI wiring assertions (GAP-2) ──────────────────────────────────────────────────
# Guards that the two workflows' test-scripts blocks stay in parity for the set of
# `bash scripts/__tests__/*.test.sh` invocations they run. A full byte-diff of the
# extracted `test-scripts:` job blocks was considered but rejected as brittle: the
# two jobs differ in unrelated ways (job name prefixes, deploy-specific steps
# interleaved before/after in each file, comment wording) that have nothing to do
# with OPS-10's actual property. What OPS-10 actually needs is set equality of the
# *.test.sh invocation lines — if one workflow runs a guard suite the other omits,
# that's the real drift this assertion exists to catch.
railway_test_invocations="$(grep -oE 'bash scripts/__tests__/[A-Za-z0-9._-]+\.test\.sh' "${CI_RAILWAY}" | sort -u)"
cloudrun_test_invocations="$(grep -oE 'bash scripts/__tests__/[A-Za-z0-9._-]+\.test\.sh' "${CI_CLOUDRUN}" | sort -u)"
assert_eq "[D-08] ci-railway.yml and ci-cloudrun.yml invoke the same set of scripts/__tests__/*.test.sh suites" \
  "${cloudrun_test_invocations}" "${railway_test_invocations}"

# ── CI wiring assertions (D-07(1)) — on-disk enumeration ──────────────────────────
# The property the "five orphaned suites" drift actually needed: every *.test.sh file
# that EXISTS on disk is invoked by BOTH workflows — not just that the two workflows
# agree with each other (GAP-2 above), which they could do while both omitting the
# same orphan. `find -maxdepth 1 -type f -name '*.test.sh'` (not a bare glob) is used
# so an unmatched pattern cannot expand to its own literal under `set -u`, and so
# directories, _helpers.sh, *.test.sh.bak, the .csv/.sql fixtures, and the generated
# csv-cleanup-dirty_clean.csv are all excluded from the discovered set.
echo ""
echo "[D-07] On-disk suite enumeration: every *.test.sh present is invoked by both workflows..."
SUITES_ON_DISK="$(find "${SCRIPT_DIR}" -maxdepth 1 -type f -name '*.test.sh' | sed 's#.*/##' | sort -u)"
SUITE_COUNT="$(printf '%s\n' "${SUITES_ON_DISK}" | grep -c . || true)"

# Non-vacuity guard 1: the walk must find at least one suite. An empty or mis-globbed
# directory listing would otherwise make every downstream set-equality assertion pass
# vacuously (empty set equals empty set) — a silent, false PASS, not a FAIL.
if [[ "${SUITE_COUNT}" -ge 1 ]]; then
  echo "  PASS: [D-07] at least one *.test.sh suite discovered on disk (found ${SUITE_COUNT})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [D-07] at least one *.test.sh suite discovered on disk — found 0"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# Non-vacuity guard 2: self-referential — the discovered set must contain this suite's
# own filename. If the walk found nothing (or the wrong directory), this cannot
# silently pass; it fails alongside guard 1.
assert_contains "[D-07] discovered suite set contains ci-wiring.test.sh (self-reference, non-vacuity)" \
  "ci-wiring.test.sh" "${SUITES_ON_DISK}"

# Both sides below are sort -u'd, so this is SET equality, not sequence equality:
# step order within a workflow does not matter, and a suite invoked twice in one
# workflow does not change the result.
EXPECTED_INVOCATIONS="$(printf '%s\n' "${SUITES_ON_DISK}" | sed 's#^#bash scripts/__tests__/#' | sort -u)"

assert_eq "[D-07] on-disk *.test.sh set matches ci-railway.yml's invoked suite set" \
  "${EXPECTED_INVOCATIONS}" "${railway_test_invocations}"
assert_eq "[D-07] on-disk *.test.sh set matches ci-cloudrun.yml's invoked suite set" \
  "${EXPECTED_INVOCATIONS}" "${cloudrun_test_invocations}"

# ── CI wiring assertions (D-07(2)) — executability ─────────────────────────────────
# Every *.test.sh on disk must be executable, or CI's `bash scripts/__tests__/<x>.test.sh`
# step still runs (bash reads the file regardless of its own +x bit), but a developer
# invoking the same suite directly (`./scripts/__tests__/<x>.test.sh`) would silently hit
# "Permission denied" — exactly the D-12 exec-bit-missing defect this closes structurally.
# Uses the bash test operator, not `stat`: `stat` takes `-f '%Lp'` on macOS and `-c '%a'`
# on Linux and these suites must run on both. In CI a fresh `actions/checkout@v5` sets the
# filesystem mode from the git index, so this check is exactly an index-mode check there.
echo ""
echo "[D-07] Executability: every discovered *.test.sh must be executable..."
NOT_EXECUTABLE=0
while IFS= read -r suite; do
  [[ -z "${suite}" ]] && continue
  if [[ ! -x "${SCRIPT_DIR}/${suite}" ]]; then
    echo "  Not executable: ${suite}"
    NOT_EXECUTABLE=$((NOT_EXECUTABLE + 1))
  fi
done <<< "${SUITES_ON_DISK}"
assert_eq "[D-07] every discovered *.test.sh suite is executable" "0" "${NOT_EXECUTABLE}"

# ── CI wiring assertions (D-07(3)) — _helpers.sh mode and non-invocation ───────────
# The inverse mistake: _helpers.sh is mode 644 BY DESIGN — it is sourced, never run —
# and must not be swept up by a well-meaning bulk `chmod +x scripts/__tests__/*`, nor
# ever invoked as its own CI step (it defines no assertions of its own; invoking it as
# a step would be a no-op that manufactures false CI-log reassurance).
echo ""
echo "[D-07] _helpers.sh stays mode 644 (sourced, never run) and is never invoked as a CI step..."
if [[ ! -x "${SCRIPT_DIR}/_helpers.sh" ]]; then
  echo "  PASS: [D-07] _helpers.sh is not executable"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [D-07] _helpers.sh is executable — should be mode 644 (sourced, never run)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
HELPERS_INVOKED_RAILWAY="$(grep -c 'bash scripts/__tests__/_helpers.sh' "${CI_RAILWAY}" || true)"
HELPERS_INVOKED_CLOUDRUN="$(grep -c 'bash scripts/__tests__/_helpers.sh' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-07] ci-railway.yml never invokes _helpers.sh as a CI step" "0" "${HELPERS_INVOKED_RAILWAY}"
assert_eq "[D-07] ci-cloudrun.yml never invokes _helpers.sh as a CI step" "0" "${HELPERS_INVOKED_CLOUDRUN}"

# ── D-07(5): _helpers.sh must never pipe into `grep -q` ────────────────────────────
# Regression guard for the 2026-08-23 flake. `producer | grep -q needle` is racy under
# `set -o pipefail`, which every suite here sets: `grep -q` exits on first match, the
# producer takes SIGPIPE, the pipeline status becomes 141, pipefail propagates it, and
# the assertion reports FAIL with the needle plainly present. It fails a few percent of
# runs and passes on retry — the worst shape for a helper five suites depend on to gate
# both deploys. Measured in isolation (23KB haystack, needle near the start, 500 runs):
# pipe form 90 spurious failures, here-string 0.
#
# Use a here-string (`grep -qF -- "$needle" <<< "$haystack"`) or a case glob. Both read
# the whole input with no reader that can disappear, so there is no SIGPIPE.
#
# Scoped to _helpers.sh deliberately: it is the shared library, so a race here is
# multiplied across every suite. A suite piping into `grep -q` on its own small,
# locally-produced output is far less exposed and is not this guard's business.
HELPERS_RACY_PIPES="$(grep -cE '\|[[:space:]]*grep[[:space:]]+-[A-Za-z]*q' "${SCRIPT_DIR}/_helpers.sh" || true)"
assert_eq "[D-07] _helpers.sh never pipes into grep -q (racy under pipefail — SIGPIPE false FAILs)" \
  "0" "${HELPERS_RACY_PIPES}"

# ── CI wiring assertions (D-07(4)) — step-name parity ───────────────────────────────
# Catches one deploy path silently renaming a step while the other keeps the old name —
# a drift that GAP-2/D-07(1)'s set-equality checks cannot see (both still invoke the same
# script), but that breaks log-diffing honesty between the two deploy paths.
# step_name_for <workflow-file> <suite-filename> — finds the `run:` invocation line for
# that suite with `grep -B1 -F`, takes the preceding `- name:` line, and strips the
# leading indentation and `- name:` prefix. Trailing `|| true` (80-03 fix): a suite that
# exists on disk but is not yet wired into this workflow makes every stage of the pipe
# match nothing, and under this file's `set -euo pipefail` an unguarded pipeline failure
# here aborts the ENTIRE suite via `set -e` — silently skipping every assertion below this
# one, including the D-11 README-coverage check. Graceful-empty is also the intended
# result: D-07(4) below is explicitly unpinned for "both empty" (see its comment), so a
# missing suite correctly reports no mismatch here rather than crashing the run.
step_name_for() {
  local workflow_file="$1" suite_filename="$2"
  grep -B1 -F "bash scripts/__tests__/${suite_filename}" "${workflow_file}" \
    | grep -- '- name:' \
    | sed -E 's/^[[:space:]]*-[[:space:]]*name:[[:space:]]*//' || true
}

echo ""
echo "[D-07] Step-name parity: both workflows use the same CI step name for the same suite..."
STEP_NAME_MISMATCHES=0
while IFS= read -r suite; do
  [[ -z "${suite}" ]] && continue
  railway_name="$(step_name_for "${CI_RAILWAY}" "${suite}")"
  cloudrun_name="$(step_name_for "${CI_CLOUDRUN}" "${suite}")"
  if [[ "${railway_name}" != "${cloudrun_name}" ]]; then
    echo "  Step name mismatch for ${suite}: railway=\"${railway_name}\" cloudrun=\"${cloudrun_name}\""
    STEP_NAME_MISMATCHES=$((STEP_NAME_MISMATCHES + 1))
  fi
done <<< "${SUITES_ON_DISK}"
assert_eq "[D-07] step names for the same suite are character-identical between ci-railway.yml and ci-cloudrun.yml" \
  "0" "${STEP_NAME_MISMATCHES}"

# ── CI wiring assertions (D-11) — README coverage ───────────────────────────────
# Reuses the SUITES_ON_DISK listing already computed above for D-07(1) — reusing it
# (rather than re-walking the directory) is what makes this check inherit the same
# non-vacuity guard, so it can never pass over an empty discovered set. Per-filename
# containment: a suite's bare filename must appear literally somewhere in the README,
# via a simple `grep -qF`. This is a coverage floor, not a content audit — it proves
# no suite is MISSING from the README, not that the prose describing any suite is
# accurate. It is also insensitive to row order: reordering the per-suite sections in
# README.md does not change this assertion's pass/fail result, because containment is
# per-filename, not positional or sequence matching.
echo ""
echo "[D-11] README coverage: every discovered *.test.sh filename is documented..."
TESTS_README="${SCRIPT_DIR}/README.md"
assert_file_exists "[D-11] scripts/__tests__/README.md exists" "${TESTS_README}"

UNDOCUMENTED_SUITES=0
while IFS= read -r suite; do
  [[ -z "${suite}" ]] && continue
  if ! grep -qF "${suite}" "${TESTS_README}"; then
    echo "  Undocumented suite (filename not found in README.md): ${suite}"
    UNDOCUMENTED_SUITES=$((UNDOCUMENTED_SUITES + 1))
  fi
done <<< "${SUITES_ON_DISK}"
assert_eq "[D-11] every discovered *.test.sh filename appears in scripts/__tests__/README.md" \
  "0" "${UNDOCUMENTED_SUITES}"

# ── CI wiring assertions (D-14) — README assertion-count parity, DB-free suites ────
# D-14 exists to prevent recurrence of a defect this same fix corrects: D-11 above
# proves every suite's *filename* is documented, but its own comment concedes that is
# "a coverage floor, not a content audit" — it says nothing about whether the prose
# describing a suite (specifically its quoted "**N assertions.**" figure) is accurate.
# README.md previously quoted 26 for this very suite after 80-03's [D-13] block raised
# its real count to 39, and that drift was caught by human re-reading, not a test —
# the same failure mode as 80-02's Deviation 2 (24 vs 26, same file, same field). D-14
# closes it structurally: for every DB-free suite it can safely re-run, it actually
# RUNS the suite, parses its own emitted "Results: N passed" line, and asserts that N
# equals the count README.md quotes in that suite's subsection.
#
# db-migration.integration.test.sh is excluded and NOT dynamically checked here:
# pinning it would require Docker inside a suite whose entire design property (D-05)
# is that it runs DB-free on every local invocation — running it from here would
# reintroduce exactly the dependency this suite exists to avoid. Its README count
# stays a manual-only concern (see README.md's "Prerequisites and skip behaviour").
#
# ci-wiring.test.sh (this file) is excluded from the dynamic RUN loop below to avoid
# self-invocation / infinite recursion. Its own count is deliberately NOT re-derived
# by static analysis of its own assert_* call sites either: this file mixes assert_*
# helper calls with several inline PASS/FAIL blocks (the two D-07(1) non-vacuity
# guards, the D-07(2) executability loop, the D-07(3) mode check, the D-13 step-
# ordering check) that never go through a named assert_* function, so a source-level
# count would either double- or under-count them — and would itself be a second,
# harder-to-audit place this same number could drift. Instead this suite's own count
# is pinned as an explicit literal below, matching the literal corrected into the
# README by this same fix: changing one without the other now fails loudly here.
echo ""
echo "[D-14] README assertion-count parity: observed 'Results: N passed' vs README's quoted count, DB-free suites..."

DBFREE_SUITES="$(printf '%s\n' "${SUITES_ON_DISK}" \
  | grep -v -e '^ci-wiring\.test\.sh$' -e '^db-migration\.integration\.test\.sh$' || true)"
DBFREE_SUITE_COUNT="$(printf '%s\n' "${DBFREE_SUITES}" | grep -c . || true)"

# Non-vacuity guard: mirrors the D-07(1) guard 1 pattern above — an empty DB-free
# suite set (e.g. from a grep-filter regression) would otherwise make the loop below
# a silent no-op, a false PASS rather than a FAIL.
if [[ "${DBFREE_SUITE_COUNT}" -ge 1 ]]; then
  echo "  PASS: [D-14] at least one DB-free suite discovered to check (found ${DBFREE_SUITE_COUNT})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [D-14] at least one DB-free suite discovered to check — found 0"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# readme_assertion_count_for <suite-filename> — extracts the "**N assertions.**"
# figure from that suite's own "### `<suite>`" subsection in README.md, scoped to
# stop at the next "### " heading so it can never accidentally read a neighboring
# suite's count. The section is joined onto one line (tr newline->space) before
# the "**N assertions.**" pattern is matched, because prose wrapping in this README
# routinely splits "**13" and "assertions.**" across two source lines (e.g. the
# csv-cleanup.test.sh subsection) — a line-scoped grep would silently find nothing
# for those suites and manufacture a false FAIL via the "no count found" sentinel.
readme_assertion_count_for() {
  local suite_filename="$1"
  awk -v heading="### \`${suite_filename}\`" '
    $0 == heading { flag=1; next }
    /^### / { if (flag) exit }
    flag { print }
  ' "${TESTS_README}" | tr '\n' ' ' | grep -oE '\*\*[0-9]+ assertions\.\*\*' | grep -oE '[0-9]+'
}

while IFS= read -r suite; do
  [[ -z "${suite}" ]] && continue
  observed_count="$(bash "${SCRIPT_DIR}/${suite}" 2>&1 \
    | grep -E '^Results: [0-9]+ passed' | tail -1 | grep -oE '^Results: [0-9]+' | grep -oE '[0-9]+' || true)"
  readme_count="$(readme_assertion_count_for "${suite}" || true)"
  assert_eq "[D-14] ${suite}: observed passed-assertion count matches README's quoted count" \
    "${observed_count:-<no Results line captured>}" "${readme_count:-<no README count found>}"
done <<< "${DBFREE_SUITES}"

# This suite's own count, pinned as a literal (self-invocation excluded above to
# avoid infinite recursion).
#
# KNOWN LIMITATION — read before trusting this line. It compares two pieces of
# STATIC text: the literal below and the README's quoted figure. Neither tracks
# this file's real runtime count. Adding an assertion here moves the observed
# count (say 48 -> 49) while both the literal and the README stay 48, and this
# check still PASSES. Empirically confirmed 2026-08-15 by injecting one extra
# assertion: the suite reported "Results: 49 passed, 0 failed".
#
# So this catches literal-vs-README disagreement only. It does NOT close the
# drift class for this file — which is, notably, the one file where that drift
# has actually shipped twice (80-02 Deviation 2: 24 vs 26; 80-03: 26 vs 39).
# The remaining exposure is recorded as a manual-only residual in
# .planning/phases/80-ci-test-coverage-documentation/80-VALIDATION.md (V-80-R1).
#
# Closing it properly requires an env-sentinel self-run (re-invoke this file with
# the [D-14] block skipped, then assert README == child_count + block_size). That
# was deliberately declined 2026-08-15: it adds a second full pass to every CI
# push on top of D-14's existing ~16s. Revisit if this drifts a third time.
#
# Until then: update this literal AND the README in the same commit as any change
# to this file's assertion count. Neither is checked against reality.
CIWIRING_README_COUNT="$(readme_assertion_count_for "ci-wiring.test.sh" || true)"
assert_eq "[D-14] ci-wiring.test.sh's own README-quoted count matches the literal pinned here (self-run excluded to avoid recursion)" \
  "50" "${CIWIRING_README_COUNT:-<no README count found>}"

# ── CI wiring assertions (D-13) — extracted-gate/caller contract ─────────────────
# Anti-drift pins between scripts/ci-verify-backend-origin.sh (the extracted D-13
# fail-closed origin-consistency gate) and the ci-cloudrun.yml deploy job step that
# invokes it — the step could be renamed to invoke a different path, the script could
# be deleted or moved, or an env: key the script reads could be pruned from the deploy
# job, all without any of the assertions above noticing (they cover the test-scripts
# job, not the deploy job). The gate itself is Cloud-Run-only; these assertions are
# all against ${CI_CLOUDRUN} unless noted.
echo ""
echo "[D-13] Extracted-gate contract: the deploy job cannot silently drift from its script..."

assert_grep "[D-13] ci-cloudrun.yml deploy job invokes the gate by its exact path" \
  "bash scripts/ci-verify-backend-origin.sh" "${CI_CLOUDRUN}"

GATE_SUBJECT="${REPO_ROOT}/scripts/ci-verify-backend-origin.sh"
assert_file_exists "[D-13] scripts/ci-verify-backend-origin.sh exists on disk (a step invoking a deleted script would otherwise only fail at deploy time)" \
  "${GATE_SUBJECT}"

# Anchored to the deploy job's env: block indentation (6 spaces, `^      KEY:`) —
# a plain substring match on e.g. "VITE_API_URL:" would also match the pre-authentication
# gate's "CHECK_VITE_API_URL: ..." line (10-space indented, different key name but the
# same trailing substring), making the assertion pass vacuously even with the real
# deploy-job env: key removed. The anchor is what makes this assertion actually test
# the deploy job's env: block rather than "does this substring appear anywhere".
assert_grep_regex "[D-13] deploy job's env: block supplies PROJECT_ID" '^      PROJECT_ID:' "${CI_CLOUDRUN}"
assert_grep_regex "[D-13] deploy job's env: block supplies REGION" '^      REGION:' "${CI_CLOUDRUN}"
assert_grep_regex "[D-13] deploy job's env: block supplies BACKEND_SERVICE" '^      BACKEND_SERVICE:' "${CI_CLOUDRUN}"
assert_grep_regex "[D-13] deploy job's env: block supplies VITE_API_URL" '^      VITE_API_URL:' "${CI_CLOUDRUN}"

GATE_STEP_COUNT="$(grep -c 'name: Verify VITE_API_URL matches the backend service origin' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-13] the gate step name is present exactly once" "1" "${GATE_STEP_COUNT}"

assert_grep "[D-13] the pre-authentication config gate step is still present (not replaced)" \
  "Verify required repository configuration" "${CI_CLOUDRUN}"

PORT80_COUNT="$(grep -c -- '--port=80' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-13] --port=80 survives on the frontend deploy" "1" "${PORT80_COUNT}"

MININSTANCES1_COUNT="$(grep -c -- '--min-instances=1' "${CI_CLOUDRUN}" || true)"
assert_eq "[D-13] --min-instances=1 survives on the backend deploy" "1" "${MININSTANCES1_COUNT}"

CONTINUE_ON_ERROR_RAILWAY="$(grep -v '^\s*#' "${CI_RAILWAY}" | grep -c 'continue-on-error' || true)"
assert_eq "[D-13] ci-railway.yml carries no step-level continue-on-error" "0" "${CONTINUE_ON_ERROR_RAILWAY}"

CONTINUE_ON_ERROR_CLOUDRUN="$(grep -v '^\s*#' "${CI_CLOUDRUN}" | grep -c 'continue-on-error' || true)"
assert_eq "[D-13] ci-cloudrun.yml carries no step-level continue-on-error" "0" "${CONTINUE_ON_ERROR_CLOUDRUN}"

# line_of <pattern> <file> — first matching line number, or empty if no match.
line_of() {
  local pattern="$1" file="$2"
  grep -n -- "${pattern}" "${file}" | head -1 | cut -d: -f1
}

SDK_LINE="$(line_of 'name: Set up Cloud SDK' "${CI_CLOUDRUN}")"
GATE_LINE="$(line_of 'name: Verify VITE_API_URL matches the backend service origin' "${CI_CLOUDRUN}")"
BUILD_LINE="$(line_of 'docker build' "${CI_CLOUDRUN}")"

if [[ -z "${SDK_LINE}" ]]; then
  echo "  FAIL: [D-13] step ordering: could not locate 'Set up Cloud SDK' in ci-cloudrun.yml"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [[ -z "${GATE_LINE}" ]]; then
  echo "  FAIL: [D-13] step ordering: could not locate the gate step name in ci-cloudrun.yml"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [[ -z "${BUILD_LINE}" ]]; then
  echo "  FAIL: [D-13] step ordering: could not locate the first 'docker build' in ci-cloudrun.yml"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  if [[ "${SDK_LINE}" -lt "${GATE_LINE}" && "${GATE_LINE}" -lt "${BUILD_LINE}" ]]; then
    ORDERING_RESULT="ok"
  else
    ORDERING_RESULT="SDK_LINE=${SDK_LINE} GATE_LINE=${GATE_LINE} BUILD_LINE=${BUILD_LINE}"
  fi
  assert_eq "[D-13] step ordering: Set up Cloud SDK < gate step < first docker build" "ok" "${ORDERING_RESULT}"
fi

echo ""
echo "==================================================="
print_results
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
