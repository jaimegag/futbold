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
# The `test-scripts` job runs this suite on every CI push. A suite that shelled out to a build
# would add minutes to that job on every push and would make Docker a dependency of a
# deliberately DB-free check. Everything below is static analysis of files already
# on disk. Do not "improve" this suite by making it run the build — that is a regression, not a
# feature.
#
# ── Assertion-count stability ─────────────────────────────────────────────────────────────────
# Loops accumulate into a single counter and assert ONCE. Never one assertion per discovered file:
# this suite's own end-of-run self-check (verify_own_assertion_count, _helpers.sh) pins its count
# against the README, so a per-file count would go red every time an IT class is added or removed
# — punishing unrelated work for this suite's bookkeeping.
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

# ── D-08 parser preflight (84-09, widened 88-01) ──────────────────────────────────────────────
# Per the LOCKED decision D-08 (84-CONTEXT.md), the pom-membership and workflow-invocation
# verdicts below are decided by PARSING backend/pom.xml and both workflow files with mikefarah
# `yq` — never by matching them with line/regex greps. Three consecutive rounds of patching
# the specific reproduced grep bypass left an adjacent one open (84-VERIFICATION.md,
# 84-REVIEW-GAPS.md); the parser switch removes the category instead of the spelling.
#
# require_parser has NO `CI` conditional and NO skip branch, on purpose: absence, a
# wrong-flavour `yq`, or one whose expression semantics silently changed must be RED in every
# environment, not just CI. Identity is checked first (github.com/mikefarah/yq in the banner),
# then a small capability probe (D-88-01/D-88-02) — never a fixed major-version substring.
require_parser() {
  if ! command -v yq >/dev/null 2>&1; then
    echo "FATAL: yq (mikefarah) is not on PATH." >&2
    echo "  This suite reaches its verdict about backend/pom.xml and both workflow files by" >&2
    echo "  PARSING them with mikefarah yq (D-08) — there is no fallback and no skip path." >&2
    echo "  Install it: brew install yq   (macOS)" >&2
    echo "  It is preinstalled on ubuntu-latest (actions/runner-images); if this step ever fails" >&2
    echo "  there, install it explicitly in a preceding CI step — never make this suite tolerate" >&2
    echo "  its absence." >&2
    exit 1
  fi

  local version_banner
  version_banner="$(yq --version 2>&1 || true)"
  if ! grep -qF 'github.com/mikefarah/yq' <<< "${version_banner}"; then
    echo "FATAL: the 'yq' on PATH is not mikefarah yq." >&2
    echo "  Got: ${version_banner}" >&2
    echo "  A different tool named 'yq' (e.g. the python kislyuk/yq wrapper) has incompatible" >&2
    echo "  expression semantics and would silently produce wrong verdicts (T-84-09-02)." >&2
    echo "  Install the correct one: brew install yq   (macOS) — preinstalled on ubuntu-latest." >&2
    exit 1
  fi

  # Capability probe (D-88-02): exercises the three yq constructs whose failure mode is a
  # plausible-but-wrong ANSWER rather than a crash, instead of pinning a banner major version.
  local probe_xml probe_map probe_true probe_false
  probe_xml="$(yq -p=xml -o=json -I=0 '.r.a."+@id"' <<< '<r><a id="1">x</a></r>' 2>/dev/null || true)"
  probe_map="$(yq -o=json -I=0 '[.. | select(type == "!!map") | select(has("k"))] | length' <<< $'a:\n  k: 1\nb:\n  z: 2' 2>/dev/null || true)"
  probe_true=0; yq -e 'contains(["x"])' <<< '["x","y"]' >/dev/null 2>&1 || probe_true=$?
  probe_false=0; yq -e 'contains(["z"])' <<< '["x","y"]' >/dev/null 2>&1 || probe_false=$?
  if [ "${probe_xml}" != '"1"' ] || [ "${probe_map}" != "1" ] \
     || [ "${probe_true}" != "0" ] || [ "${probe_false}" = "0" ]; then
    # WR-01 (88-REVIEW.md), corrected per D-89-17/D-89-18 — the review's own suggested patch
    # carries two defects, neither reintroduced here:
    #   1. Captures live INSIDE this failure branch, never before the `if` — this branch always
    #      ends in `exit 1`, so re-running both probes here (rather than unconditionally above)
    #      costs nothing on the passing path, which runs in `test-scripts` on every CI push.
    #   2. Each capture is printed UNCONDITIONALLY with a `${var:-<none>}` default, never behind a
    #      `[ -n "${var}" ] && echo ...` compound — under this suite's `set -euo pipefail` (line 2),
    #      an empty capture would make that compound return non-zero and kill the script BEFORE the
    #      "Pin a known-good mikefarah build" recovery hint prints, degrading the very message this
    #      fix exists to improve.
    local probe_xml_err probe_map_err
    probe_xml_err="$(yq -p=xml -o=json -I=0 '.r.a."+@id"' <<< '<r><a id="1">x</a></r>' 2>&1 1>/dev/null || true)"
    probe_map_err="$(yq -o=json -I=0 '[.. | select(type == "!!map") | select(has("k"))] | length' <<< $'a:\n  k: 1\nb:\n  z: 2' 2>&1 1>/dev/null || true)"
    echo "FATAL: the 'yq' on PATH cannot do what this suite needs (capability probe failed)." >&2
    echo "  version banner: ${version_banner}" >&2
    echo "  probe results — xml-attr: ${probe_xml:-<empty>} (want \"1\"), map-count: ${probe_map:-<empty>} (want 1)," >&2
    echo "  -e true/false exit: ${probe_true}/${probe_false} (want 0/non-zero)." >&2
    echo "  xml probe stderr: ${probe_xml_err:-<none>}" >&2
    echo "  map probe stderr: ${probe_map_err:-<none>}" >&2
    echo "  Pin a known-good mikefarah build: brew install yq   (macOS) — preinstalled on ubuntu-latest." >&2
    exit 1
  fi
}

require_parser

# require_perl — hard preflight for the 84-11 bypass/healthy corpus harness below, which derives
# its fixtures from the live pom/workflow files via a LITERAL (non-regex) substring replace
# implemented in perl (index()/substr()). Bash's own ${var/pattern/replacement} was measured to
# take multiple seconds on a pattern containing regex-special characters like `()` and `==` — a
# glob-engine pathology, not a data-size problem (84-11-SUMMARY.md has the reproduction). No `CI`
# conditional and no skip branch, matching require_parser()'s own discipline: perl ships on macOS
# and is preinstalled on ubuntu-latest, so its absence anywhere this suite runs is itself a signal
# worth failing loudly on, not tolerating.
require_perl() {
  if ! command -v perl >/dev/null 2>&1; then
    echo "FATAL: perl is not on PATH." >&2
    echo "  The 84-11 bypass/healthy corpus harness below needs it for literal fixture mutation." >&2
    echo "  It is preinstalled on macOS and on ubuntu-latest; if this ever fails there, install" >&2
    echo "  it explicitly in a preceding CI step." >&2
    exit 1
  fi
}

require_perl

readonly POM="backend/pom.xml"
readonly CI_CLOUDRUN=".github/workflows/ci-cloudrun.yml"
readonly CI_RAILWAY=".github/workflows/ci-railway.yml"
readonly IT_ROOT="backend/src/test"
# The exact command string both workflows must run. Kept in ONE place so the literal appears once:
# this suite asserts ON that string, it never executes a build (see the header constraint).
readonly VERIFY_CMD='mvn --batch-mode verify'
# The exact, whole-line maven invocation both workflows' maven step must run. Used below to build
# ALLOWED_RUN_BODY (D-09 / WF-RUN-BODY) — the literal appears in exactly this one place in the
# file; WF-RUN-BODY constrains the step's ENTIRE comment-stripped run body to equal
# ALLOWED_RUN_BODY exactly, so anything appended after the tee redirect — `|| true`, `; exit 0`,
# a further pipe, a trailing `exit 0` on its own line — is a difference from the allowed program
# by construction, closing the wf-or-true bypass (84-VERIFICATION.md) and the round-4 laundering
# spellings (D-09) without needing to know any of those spellings in advance.
readonly VERIFY_LINE='mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"'
# The pipefail line the allowed run body's first line must equal — see ALLOWED_RUN_BODY below.
readonly PIPEFAIL_LINE='set -o pipefail'
# ALLOWED_RUN_BODY (D-09 / WF-RUN-BODY): the maven step's run: scalar, once comment lines and
# blank lines are dropped and each remaining line is trimmed at both ends, must equal this value
# EXACTLY — the pipefail line followed by the verify line, and nothing else. This is a PROPERTY,
# not an enumeration: it names no forbidden spelling, only the entire allowed program, so a
# statement appended anywhere in the scalar — before the pipefail line, between the two lines, or
# after the verify line — is a difference whether or not anyone has seen that spelling before.
# Confirmed byte-for-byte against both live workflow files during planning; a RED against an
# unmutated file means a live workflow changed, not that this constant needs editing to match it.
readonly ALLOWED_RUN_BODY="${PIPEFAIL_LINE}
${VERIFY_LINE}"
# The maven step's exact name in both workflows' test-backend job — the key workflow_gate_offenders
# selects it by in the parsed steps sequence.
readonly MAVEN_STEP_NAME='Run backend unit + Testcontainers ITs'
# The classifier step's exact name — the OTHER named step workflow_gate_offenders locates by its
# own key, so a failure() guard or a path invocation on a sibling step cannot satisfy the rules
# scoped to this one (WR-02's exact defect shape).
readonly CLASSIFIER_STEP_NAME='Classify backend test failure (infrastructure vs assertion)'
# The classifier step's exact, whole run: scalar (84-15 / D-09) — WF-CLASSIFIER-PATH now compares
# the step's trimmed run body against this literal as a WHOLE VALUE, not a substring containment
# test. The predecessor containment test passed on a superstring (a disabled-suffix path, a
# mention of the path inside an echo) while certifying an exact invocation it did not check
# (84-REVIEW-GAPS2.md WR-01).
readonly CLASSIFIER_RUN_LINE='bash scripts/ci-classify-backend-failure.sh "${RUNNER_TEMP}/backend-tests.log"'
# The classifier step's exact, whole guard expression (84-15 / D-09) — WF-CLASSIFIER-GUARD now
# compares the step's trimmed if: value against this literal as a WHOLE VALUE, not a containment
# test for a failure() call. The predecessor matched any expression containing a failure() call,
# including its own negation, which satisfied the rule while running the classifier only on green
# builds — the precise inverse of the rule's stated intent (84-REVIEW-GAPS2.md WR-02).
readonly CLASSIFIER_GUARD="failure() && steps.backend-tests.outcome == 'failure'"
# The only artifactId this pom.xml may parse to — the non-vacuity anchor's expected value
# (pom_anchor_ok). A malformed or truncated pom does not carry this, by construction.
readonly POM_EXPECTED_ARTIFACT_ID='futbold'

# ── Parsed-document helpers (D-08) ────────────────────────────────────────────────────────────
# pom_json / workflow_json always pass an explicit -o=json: `yq -p=xml` without an explicit
# output flag emits a format-autodetect WARN on stderr, which would otherwise pollute captured
# output. Callers cache the returned JSON string once per file (see the call sites below) rather
# than re-invoking yq per assertion, keeping this suite inside the runtime budget the
# `test-scripts` job pays on every push.
pom_json() {
  yq -p=xml -o=json '.' "$1"
}

workflow_json() {
  yq -o=json '.' "$1"
}

# pom_anchor_ok — the non-vacuity anchor. LOAD-BEARING, not optional: measured during planning,
# `yq -p=xml` returns `null` at exit 0 on malformed XML and on a truncated-but-well-formed pom —
# not an error, a silent "no match found, assume clean". Without this check a mangled pom would
# read every downstream parsed verdict as vacuously clean. Requires two facts true only of a
# well-formed futbold pom: the real artifactId, and the spring-boot-maven-plugin entry under
# .project.build.plugins. Takes the ALREADY-PARSED JSON, not a path — callers that parse a path
# call this immediately afterward, before trusting anything else about the document.
pom_anchor_ok() {
  local doc="$1"
  local artifact_id spring_boot_count
  artifact_id="$(yq '.project.artifactId // ""' <<< "${doc}" 2>/dev/null || true)"
  [ "${artifact_id}" = "${POM_EXPECTED_ARTIFACT_ID}" ] || return 1

  spring_boot_count="$(yq '[[.project.build.plugins.plugin] | flatten | .[] | select(.artifactId == "spring-boot-maven-plugin")] | length' <<< "${doc}" 2>/dev/null || true)"
  [ "${spring_boot_count}" = "1" ] || return 1

  return 0
}

# pom_binding_offenders <pom-path> [pom-json] — path-parameterized verdict (84-11's corpus
# exercises this exact function against fixture files, never a copy of its logic). Emits
# "OFFENDER <code>: <reason>" lines then a final "SUMMARY offenders=<N>" line. The optional
# second argument lets the live check reuse an already-parsed/anchor-checked document without a
# second yq invocation; when omitted (the shape 84-11's fixtures will call), the function parses
# and anchor-checks the path itself, so a mangled fixture fed here ALSO fails loudly rather than
# silently reporting zero offenders.
#
# D-08 (84-10): every rule below queries the PARSED document — never ${pom_path}'s text. Rules
# that reason about the Failsafe element itself operate on a parsed SUBTREE (fs_node) rather than
# a text region, so child order inside <plugin> cannot hide a fact from them — this is what closes
# IN-01: a <version> or <configuration> written above <artifactId> is still just a key on the same
# parsed map, and a map has no notion of child order the way a text region does. Every rule that
# asserts an ABSENCE is guarded by the fs_node-not-found anchor (or, for the two whole-document
# rules, by pom_anchor_ok above) so a query that silently resolved to nothing cannot read as a
# passing (offenders=0) verdict.
pom_binding_offenders() {
  local pom_path="$1" doc="${2:-}"
  local offenders=0

  if [ -z "${doc}" ]; then
    if ! doc="$(pom_json "${pom_path}")"; then
      echo "OFFENDER pom-parse-failed: yq could not parse ${pom_path} as XML at all"
      echo "SUMMARY offenders=1"
      return
    fi
  fi

  if ! pom_anchor_ok "${doc}"; then
    echo "OFFENDER pom-anchor-failed: parsed ${pom_path} does not carry the expected artifactId=${POM_EXPECTED_ARTIFACT_ID} / spring-boot-maven-plugin anchor — treated as mangled rather than a trustworthy clean parse"
    echo "SUMMARY offenders=1"
    return
  fi

  # POM-DECL-UNIQUE: exactly one Failsafe declaration ANYWHERE in the document — not scoped to
  # .project.build.plugins, so a second declaration under <pluginManagement> or a <profile> (an
  # ambiguous effective config, and the shape a future relocation attempt would take) is caught
  # even though POM-MEMBERSHIP below only looks under .project.build.plugins.
  local fs_all_count
  fs_all_count="$(yq '[.. | select(type == "!!map") | select(has("artifactId")) | select(.artifactId == "maven-failsafe-plugin")] | length' <<< "${doc}")"
  if [ "${fs_all_count}" != "1" ]; then
    echo "OFFENDER POM-DECL-UNIQUE: maven-failsafe-plugin appears ${fs_all_count} time(s) anywhere in the parsed document (expected exactly 1) — a second declaration makes the effective configuration ambiguous"
    offenders=$((offenders + 1))
  fi

  # POM-MEMBERSHIP (84-09): the Failsafe plugin must be reachable under .project.build.plugins
  # itself, normalised with a `[x] | flatten` wrapper so a single-plugin map and a multi-plugin
  # sequence behave alike. An entry reachable only under .project.build.pluginManagement is an
  # offender — the original 2026-08-17 defect's exact shape, caught regardless of any comment
  # sharing a line with the pluginManagement boundary tag (84-VERIFICATION.md bypass id
  # pom-relocate-trailing-comment, which the predecessor's line-stripping awk could not see).
  local fs_count
  fs_count="$(yq '[[.project.build.plugins.plugin] | flatten | .[] | select(.artifactId == "maven-failsafe-plugin")] | length' <<< "${doc}")"
  if [ "${fs_count}" != "1" ]; then
    echo "OFFENDER POM-MEMBERSHIP: maven-failsafe-plugin is not present exactly once under .project.build.plugins in ${pom_path} (found ${fs_count} in the parsed document) — an entry reachable only under <pluginManagement> pins a version and binds nothing"
    offenders=$((offenders + 1))
  fi

  # Every remaining pom rule reasons about the Failsafe element ITSELF as a parsed subtree.
  # Locate it once here; if it cannot be found, emit ONE named anchor offender instead of letting
  # every rule below silently pass over a null node.
  local fs_node
  fs_node="$(yq '[.. | select(type == "!!map") | select(has("artifactId")) | select(.artifactId == "maven-failsafe-plugin")][0] // {}' <<< "${doc}")"

  if [ -z "${fs_node}" ] || [ "${fs_node}" = "{}" ] || [ "${fs_node}" = "null" ]; then
    echo "OFFENDER pom-node-not-found: no maven-failsafe-plugin element could be located to evaluate its goals, configuration, or version against"
    offenders=$((offenders + 1))
  else
    # POM-PLUGIN-KEYSET / POM-CONFIG-KEYSET / POM-EXEC-KEYSET / POM-EXECUTION-KEYSET (84-16 / D-09)
    # — CLOSED KEY SETS at all three levels of the parsed Failsafe element: the plugin element
    # itself, its <configuration> node, and its single <execution>. Each is an ALLOW-SET, not a
    # forbidden-key list: D-09's whole point is that a deny-list is an enumeration the next round
    # finds the omission in, while an allow-set makes every key nobody has named an offender by
    # construction. The live values below were confirmed during planning to be exactly what
    # backend/pom.xml carries today (plugin: groupId/artifactId/configuration/executions;
    # configuration: failIfNoTests/classesDirectory; executions: execution; execution:
    # goals/id) — if any of these reds on an unmutated tree, that is a planning error, not a pom
    # defect, and must be reported rather than "fixed" by editing the pom to match the guard.
    #
    # Every comparison below is reduced to a SCALAR (keys sorted, then joined into one string,
    # compared as a bash string) before comparing, never a yq sequence ==: MEASURED on mikefarah
    # yq v4.53.6, the equality operator does not deep-compare sequences — two byte-identical
    # arrays compare false — so a direct sequence comparison here would red all four rules on an
    # untouched pom. This is the same scalar-reduction discipline WF-ENV-CLOSED (84-15) already
    # established for the identical yq defect on the workflow side.
    local plugin_keys_sorted expected_plugin_keys_sorted
    plugin_keys_sorted="$(yq 'keys | sort | join(",")' <<< "${fs_node}")"
    expected_plugin_keys_sorted="artifactId,configuration,executions,groupId"
    if [ "${plugin_keys_sorted}" != "${expected_plugin_keys_sorted}" ]; then
      echo "OFFENDER POM-PLUGIN-KEYSET: the parsed Failsafe <plugin> element's key set is [${plugin_keys_sorted:-<empty>}], not exactly [${expected_plugin_keys_sorted}] — a new key on this element (e.g. a local <version>) is a deliberate change to what the deploy gate runs; add it to this rule's allowed set in the same commit as a healthy corpus id proving it benign"
      offenders=$((offenders + 1))
    fi

    local config_keys_sorted expected_config_keys_sorted
    config_keys_sorted="$(yq '.configuration // {} | keys | sort | join(",")' <<< "${fs_node}")"
    expected_config_keys_sorted="classesDirectory,failIfNoTests"
    if [ "${config_keys_sorted}" != "${expected_config_keys_sorted}" ]; then
      echo "OFFENDER POM-CONFIG-KEYSET: the parsed Failsafe <configuration> node's key set is [${config_keys_sorted:-<empty>}], not exactly [${expected_config_keys_sorted}] — this is the rule that closes both 84-REVIEW-GAPS2.md reproductions (a skip knob and an ignore-test-failures knob are each just a key outside this set, as is every skip spelling and every knob nobody has thought of); add a legitimate new parameter to this rule's allowed set in the same commit as a healthy corpus id proving it benign"
      offenders=$((offenders + 1))
    fi

    local execs_keys_sorted expected_execs_keys_sorted
    execs_keys_sorted="$(yq '.executions // {} | keys | sort | join(",")' <<< "${fs_node}")"
    expected_execs_keys_sorted="execution"
    if [ "${execs_keys_sorted}" != "${expected_execs_keys_sorted}" ]; then
      echo "OFFENDER POM-EXEC-KEYSET: the parsed Failsafe <executions> node's key set is [${execs_keys_sorted:-<empty>}], not exactly [${expected_execs_keys_sorted}] — a key here other than the single execution is a deliberate change to what the deploy gate runs; add it to this rule's allowed set in the same commit as a healthy corpus id proving it benign"
      offenders=$((offenders + 1))
    fi

    local execution_keys_sorted expected_execution_keys_sorted
    execution_keys_sorted="$(yq '.executions.execution // {} | keys | sort | join(",")' <<< "${fs_node}")"
    expected_execution_keys_sorted="goals,id"
    if [ "${execution_keys_sorted}" != "${expected_execution_keys_sorted}" ]; then
      echo "OFFENDER POM-EXECUTION-KEYSET: the parsed Failsafe <execution>'s key set is [${execution_keys_sorted:-<empty>}], not exactly [${expected_execution_keys_sorted}] — this is the rule that subsumes POM-EXEC-CONFIG below (an execution-level <configuration> is simply a key outside this set); add a legitimate new parameter to this rule's allowed set in the same commit as a healthy corpus id proving it benign"
      offenders=$((offenders + 1))
    fi

    local goals
    goals="$(yq '[.executions.execution.goals.goal] | flatten' <<< "${fs_node}")"

    # POM-GOAL-IT / POM-GOAL-VERIFY: read as list membership of the execution's goals node, so
    # their order and formatting are irrelevant — only whether both bound goals are present.
    if ! yq -e 'contains(["integration-test"])' <<< "${goals}" >/dev/null 2>&1; then
      echo "OFFENDER POM-GOAL-IT: the integration-test goal is not bound in the parsed Failsafe execution — without it Failsafe never runs the *IT.java classes at all"
      offenders=$((offenders + 1))
    fi
    if ! yq -e 'contains(["verify"])' <<< "${goals}" >/dev/null 2>&1; then
      echo "OFFENDER POM-GOAL-VERIFY: the verify goal is not bound in the parsed Failsafe execution — integration-test RUNS the ITs but never fails the build; binding only the first recreates the original defect in a new costume"
      offenders=$((offenders + 1))
    fi

    # POM-FAILIFNOTESTS / POM-CLASSESDIR: the non-vacuity knob and the classes directory, read as
    # configuration VALUES and compared to their required values.
    local fail_if_no_tests classes_dir
    fail_if_no_tests="$(yq '.configuration.failIfNoTests // "" | tostring' <<< "${fs_node}")"
    if [ "${fail_if_no_tests}" != "true" ]; then
      echo "OFFENDER POM-FAILIFNOTESTS: failIfNoTests is not set to true in the parsed Failsafe configuration — its default is false, and left there a zero-IT verify goes green (the precise failure mode this phase closed)"
      offenders=$((offenders + 1))
    fi
    classes_dir="$(yq '.configuration.classesDirectory // ""' <<< "${fs_node}")"
    if [ "${classes_dir}" != '${project.build.outputDirectory}' ]; then
      echo 'OFFENDER POM-CLASSESDIR: classesDirectory is not pinned to ${project.build.outputDirectory} in the parsed Failsafe configuration — Failsafe cannot load classes off the repackaged Spring Boot fat jar'
      offenders=$((offenders + 1))
    fi

    # POM-LOCAL-VERSION: version absence is scoped to the Failsafe element AS A PARSED SUBTREE,
    # so the pom's other <version> elements are structurally out of reach rather than merely
    # un-matched (closes IN-01 — see the function-level comment above).
    #
    # SUBSUMED by POM-PLUGIN-KEYSET above (84-16) — a local <version> is simply a key outside that
    # closed set — but KEPT for diagnosis, never for coverage: a version pin re-introduced here has
    # a specific, expensive consequence (splitting from the parent's pluginManagement pin, letting
    # this pom's Failsafe drift from the version every other module gets) worth naming by its own
    # offender code rather than folding into POM-PLUGIN-KEYSET's generic "unexpected key" message.
    if yq -e 'has("version")' <<< "${fs_node}" >/dev/null 2>&1; then
      echo "OFFENDER POM-LOCAL-VERSION: a local <version> exists inside the parsed Failsafe element — the parent's pluginManagement pin must stay the only source"
      offenders=$((offenders + 1))
    fi

    # POM-EXEC-CONFIG (WR-01): detected by asking whether the execution node HAS a configuration
    # child — an attribute on the element (e.g. combine.children="append") cannot hide it from a
    # key-presence test the way it hid from a fixed-string count. The plugin-level configuration
    # above (failIfNoTests, classesDirectory) is expected and legal; only an execution-level
    # <configuration> breaks Surefire's config-checksum dedup and doubles the seven-container run.
    #
    # SUBSUMED by POM-EXECUTION-KEYSET above (84-16) — an execution-level <configuration> is simply
    # a key outside that closed set — but KEPT for diagnosis, never for coverage: it names the
    # specific, expensive consequence (the seven-container Testcontainers suite running TWICE) by
    # its own offender code rather than folding into POM-EXECUTION-KEYSET's generic message.
    if yq -e '.executions.execution | has("configuration")' <<< "${fs_node}" >/dev/null 2>&1; then
      echo "OFFENDER POM-EXEC-CONFIG: an execution-level <configuration> exists inside the Failsafe element — this breaks Surefire's config-checksum dedup and runs the full seven-container Testcontainers suite twice (~+140s on CI, doubled D-05/D-06 flakiness exposure)"
      offenders=$((offenders + 1))
    fi
  fi

  # POM-SKIP-HATCH / POM-RERUN: whole-document facts, not scoped to fs_node — a hatch or a rerun
  # knob configured on some OTHER plugin element would be just as much of a hazard.
  if yq -e '[.. | select(type == "!!map") | keys | .[] | select(. == "disabledWithoutDocker")] | length > 0' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER POM-SKIP-HATCH: a disabledWithoutDocker escape hatch exists somewhere in the parsed document — a CI skip must never read as a pass"
    offenders=$((offenders + 1))
  fi
  if yq -e '[.. | select(type == "!!map") | keys | .[] | select(. == "rerunFailingTestsCount")] | length > 0' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER POM-RERUN: Failsafe's rerunFailingTestsCount knob is configured somewhere in the parsed document (D-06 — a retry would mask a real regression)"
    offenders=$((offenders + 1))
  fi

  # POM-SKIP-PROPERTY (84-16 / D-09) — SHAPE, not a closed set and not a spelling list: it is
  # closed against every capitalisation and suffix of the skip token (strictly stronger than
  # enumerating known names), and it is open against a skip mechanism whose key name does not
  # contain that token. That open direction is acceptable only because the closed key sets above
  # (POM-CONFIG-KEYSET in particular) cover the Failsafe node's own <configuration> exhaustively —
  # this rule's whole job is the route those closed sets structurally cannot see: a skip knob
  # defined as a maven property, or configured on a plugin element OTHER than Failsafe, still
  # reaches Failsafe at build time while sitting entirely outside its parsed subtree.
  #
  # Two named hazards reach the same outcome by a different word and are folded into the SAME rule
  # rather than each earning a whole-document rule of its own: testFailureIgnore (the
  # ignore-test-failures knob — this whole-document half of it catches the knob wherever it is
  # placed, not only inside the Failsafe <configuration>, which POM-CONFIG-KEYSET already covers)
  # and failIfNoSpecifiedTests (the no-specified-tests knob — Surefire/Failsafe's -Dtest=NonExistent
  # companion to failIfNoTests; set false anywhere, it lets a mistyped -Dtest selector pass silently
  # with zero tests run, the same outcome POM-FAILIFNOTESTS's own knob closes for the no-selector
  # case).
  local skip_shape_hits
  skip_shape_hits="$(yq '[.. | select(type == "!!map") | keys | .[] | select(test("(?i)skip") or . == "testFailureIgnore" or . == "failIfNoSpecifiedTests")] | join(",")' <<< "${doc}" 2>/dev/null || true)"
  if [ -n "${skip_shape_hits}" ]; then
    echo "OFFENDER POM-SKIP-PROPERTY: a key matching the skip shape exists somewhere in the parsed document (${skip_shape_hits}) — a maven property, a plugin element other than Failsafe, or a hazard reached by a different word (testFailureIgnore, failIfNoSpecifiedTests) can still reach Failsafe's skip/ignore behaviour at build time even though it sits outside the closed Failsafe key sets above"
    offenders=$((offenders + 1))
  fi

  echo "SUMMARY offenders=${offenders}"
}

# workflow_gate_offenders <workflow-path> [workflow-json] — path-parameterized verdict, same
# contract as pom_binding_offenders. Locates the maven step and the classifier step by their
# `name` WITHIN the test-backend job's parsed steps sequence, then reasons about each step's own
# keys — its `if`, its `env`, its `shell`, its `run` scalar, and its index in the sequence. Step
# boundaries are now the DOCUMENT's, not an indentation heuristic over lines — this dissolves
# IN-04 outright, and is why extract_test_backend_job()/extract_named_step() (the awk region
# extractors this function replaces) are deleted in 84-10.
#
# The only text matching left below operates on a `run:` scalar the parser already handed over —
# that is genuinely shell source, and matching it as text is accepted (T-84-10-04) — never on
# ${wf_path} or the workflow document's own YAML structure.
workflow_gate_offenders() {
  local wf_path="$1" doc="${2:-}"
  local offenders=0

  if [ -z "${doc}" ]; then
    if ! doc="$(workflow_json "${wf_path}")"; then
      echo "OFFENDER wf-parse-failed: yq could not parse ${wf_path} as YAML at all"
      echo "SUMMARY offenders=1"
      return
    fi
  fi

  # Non-vacuity anchor: the test-backend job must exist with a non-empty steps sequence before
  # any step-scoped rule below can be trusted — mirrors pom_anchor_ok's role on the pom side.
  local steps_count
  steps_count="$(yq '.jobs."test-backend".steps // [] | length' <<< "${doc}" 2>/dev/null || echo 0)"
  if [ "${steps_count:-0}" -lt 1 ] 2>/dev/null; then
    echo "OFFENDER wf-job-anchor-failed: ${wf_path} has no test-backend job with a non-empty steps sequence"
    echo "SUMMARY offenders=1"
    return
  fi

  local steps_json
  steps_json="$(yq '.jobs."test-backend".steps' <<< "${doc}")"

  # Locate the two named steps this suite reasons about. Their absence is its own offender, and
  # every rule scoped to a step below is guarded by that step having actually been found — an
  # absent step must never let a "nothing to check" query read as a compliant "checked and clean".
  local maven_step cls_step
  maven_step="$(yq ".[] | select(.name == \"${MAVEN_STEP_NAME}\")" <<< "${steps_json}" 2>/dev/null || true)"
  cls_step="$(yq ".[] | select(.name == \"${CLASSIFIER_STEP_NAME}\")" <<< "${steps_json}" 2>/dev/null || true)"

  local maven_found=1 cls_found=1
  if [ -z "${maven_step}" ] || [ "${maven_step}" = "null" ]; then
    echo "OFFENDER wf-maven-step-missing: no step named '${MAVEN_STEP_NAME}' was found in ${wf_path}'s test-backend job"
    offenders=$((offenders + 1))
    maven_found=0
  fi
  if [ -z "${cls_step}" ] || [ "${cls_step}" = "null" ]; then
    echo "OFFENDER wf-classifier-step-missing: no step named '${CLASSIFIER_STEP_NAME}' was found in ${wf_path}'s test-backend job"
    offenders=$((offenders + 1))
    cls_found=0
  fi

  if [ "${maven_found}" -eq 1 ]; then
    local run_scalar run_no_comments run_no_blank run_body_normalized
    run_scalar="$(yq '.run // ""' <<< "${maven_step}")"
    run_no_comments="$(grep -vE '^[[:space:]]*#' <<< "${run_scalar}" || true)"
    run_no_blank="$(grep -vE '^[[:space:]]*$' <<< "${run_no_comments}" || true)"
    run_body_normalized="$(sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' <<< "${run_no_blank}")"

    # WF-RUN-BODY (84-15 / D-09) — PROPERTY, replacing WF-INVOCATION, WF-PIPEFAIL, and the
    # hand-rolled-retry text probe, all three of which it subsumes. The maven step's ENTIRE run:
    # scalar — comment lines dropped, blank lines dropped, each remaining line trimmed at both
    # ends — must equal ALLOWED_RUN_BODY exactly: the pipefail line followed by the verify line,
    # and nothing else. This is a property, not an enumeration: it names no forbidden statement,
    # only the whole allowed program, so any appended statement is a difference whether or not its
    # spelling has been seen before. Closes, by construction rather than by spelling: a trailing
    # `exit 0` on its own line after the verify line; `set +e` paired with a trailing exit; an ERR
    # trap that exits zero; and the pipefail line replaced by a comment carrying the same text (a
    # comment is dropped before comparison, so its absence as a real statement is what differs).
    # Any extra statement in this scalar can set the step's exit status independently of the
    # build's — that is the concrete consequence a reader needs, not just "differs from allowed".
    if [ "${run_body_normalized}" != "${ALLOWED_RUN_BODY}" ]; then
      echo "OFFENDER WF-RUN-BODY: ${wf_path} test-backend maven step's run: scalar (comment- and blank-stripped, each line trimmed) does not equal exactly the allowed two-line program — any extra statement in this scalar can set the step's exit status independently of the build's result, silently un-gating a failed build"
      offenders=$((offenders + 1))
    fi

    # WF-SKIP-FLAG: no test-skipping flag in the COMMENT-STRIPPED run: scalar. Its env half is
    # DELETED (84-15): WF-ENV-CLOSED below now closes the step's entire env key set to exactly the
    # two keys the gate needs, which makes the MAVEN_ARGS / MAVEN_OPTS / -Dit.test= route (IN-02)
    # an offender BY KEY as an unrecognised env key, without any flag name being enumerated at
    # all — the ban-by-name this block used to run is now a ban-by-omission. This run-scalar half
    # stays even though WF-RUN-BODY above already reds on any skip flag appended to the verify
    # line — it is worth the redundancy in the direction of a more specific diagnosis: a skip flag
    # should say so by name rather than only reporting a body difference.
    local skip_pattern='skipITs|skipTests|maven\.test\.skip|failIfNoSpecifiedTests|it\.test|surefire\.failIfNoSpecifiedTests'
    local skip_in_run
    skip_in_run="$(grep -cE -- "${skip_pattern}" <<< "${run_no_comments}" || true)"
    if [ "${skip_in_run:-0}" != "0" ]; then
      echo "OFFENDER WF-SKIP-FLAG: ${wf_path} test-backend maven step passes a test-skipping flag to maven in its run: scalar — any one of these silently un-gates the seven ITs"
      offenders=$((offenders + 1))
    fi

    # WF-PROFILE: the maven step's own env must set the 'it' Spring profile.
    local profile_val
    profile_val="$(yq '.env.SPRING_PROFILES_ACTIVE // "" | tostring' <<< "${maven_step}")"
    if [ "${profile_val}" != "it" ]; then
      echo "OFFENDER WF-PROFILE: ${wf_path} test-backend maven step does not set SPRING_PROFILES_ACTIVE: it in its own env"
      offenders=$((offenders + 1))
    fi

    # WF-SHELL: read from the maven step's OWN keys, scoped to this step so the classifier step's
    # own `shell: bash` cannot satisfy this rule vacuously (IN-05's original defect shape).
    # WF-PIPEFAIL is deleted (84-15): the allowed program WF-RUN-BODY pins above contains the
    # pipefail line by construction, checked against the comment-stripped view — the deleted rule
    # was satisfied by a comment (it read the raw scalar) while WF-RUN-BODY cannot be, since a
    # comment is dropped before the comparison runs.
    local shell_val
    shell_val="$(yq '.shell // ""' <<< "${maven_step}")"
    if [ "${shell_val}" != "bash" ]; then
      echo "OFFENDER WF-SHELL: ${wf_path} test-backend maven step itself has no shell: bash declaration"
      offenders=$((offenders + 1))
    fi

    # WF-REAPER-SCOPE, part 1 of 3 (D-05 / WR-03): the reaper-disable must be present in the
    # MAVEN STEP'S OWN env. Parts 2 and 3 (job-level and workflow-level absence) are below,
    # unconditional on maven_found — a job/workflow-level occurrence is a hazard even if the
    # maven step itself is missing entirely.
    local ryuk_in_maven
    ryuk_in_maven="$(yq '.env.TESTCONTAINERS_RYUK_DISABLED // "" | tostring' <<< "${maven_step}")"
    if [ "${ryuk_in_maven}" != "true" ]; then
      echo "OFFENDER WF-REAPER-SCOPE: ${wf_path} test-backend maven step does not set TESTCONTAINERS_RYUK_DISABLED: true in its own env (D-05 — ryuk is a measured CI failure point and runners are ephemeral, so there is nothing to reap)"
      offenders=$((offenders + 1))
    fi

    # WF-ENV-CLOSED (84-15 / D-09) — PROPERTY: the maven step's env key set must equal EXACTLY the
    # two keys the gate needs (the Spring profile and the reaper disable, both already pinned by
    # WF-PROFILE and WF-REAPER-SCOPE above). Compared as a SCALAR in bash — the node's keys sorted
    # and joined into one string — never as a yq sequence: MEASURED on mikefarah yq v4.53.6, the
    # equality operator does not deep-compare sequences (two byte-identical arrays compare false),
    # so a direct sequence == here would red this rule on the unmutated tree. This is an allow-set,
    # not a deny-list: it names no key, so there is no key name a reviewer can pick that this rule
    # has not already covered — the exact route the round-4 checker reproduced against the
    # predecessor's key-name ban. It also removes the false RED on a legitimate heap tune (WR-06):
    # a heap setting still reds, but as what it actually is — an unreviewed env change on the step
    # that runs the deploy gate — rather than misdescribed as a test-skipping flag.
    local env_keys_sorted expected_env_keys_sorted
    env_keys_sorted="$(yq '.env // {} | keys | sort | join(",")' <<< "${maven_step}")"
    expected_env_keys_sorted="SPRING_PROFILES_ACTIVE,TESTCONTAINERS_RYUK_DISABLED"
    if [ "${env_keys_sorted}" != "${expected_env_keys_sorted}" ]; then
      echo "OFFENDER WF-ENV-CLOSED: ${wf_path} test-backend maven step's env key set is [${env_keys_sorted:-<empty>}], not exactly [${expected_env_keys_sorted}] — adding an env key here is a deliberate change to what the deploy gate runs; add the key to this rule's allowed set in the same commit as a healthy corpus id proving it benign"
      offenders=$((offenders + 1))
    fi

    # WF-RETRY hand-rolled-loop text probe is deleted (84-15): a retry loop around the maven
    # invocation changes the run body, so WF-RUN-BODY above catches it by construction. The probe
    # itself false-reddened on the case-insensitive word "retry" appearing in a comment — including
    # a comment documenting this very no-retry rule (WR-05) — which removing the surface answers
    # rather than tightening the pattern would. The action-shaped half of WF-RETRY (a retry-named
    # GitHub Action, or continue-on-error on any step) is unaffected and stays below.
  fi

  # WF-PERMISSIONS: job-level, independent of either named step being found.
  local perm_val
  perm_val="$(yq '.jobs."test-backend".permissions.contents // ""' <<< "${doc}")"
  if [ "${perm_val}" != "read" ]; then
    echo "OFFENDER WF-PERMISSIONS: ${wf_path} test-backend job does not declare permissions.contents: read — this job runs third-party Docker images and should not inherit an ambient read/write GITHUB_TOKEN"
    offenders=$((offenders + 1))
  fi

  # ── D-09 job-graph rules (84-14) ────────────────────────────────────────────────────────────
  # The edge that makes every other rule in this suite mean something: that the deploy job
  # actually waits on the job the seven ITs run in. Placed beside WF-PERMISSIONS: evaluated
  # unconditionally on maven_found/cls_found, because this is a job-graph fact independent of the
  # test-backend job's own step contents. Every fact below is read from the parsed document
  # already held in ${doc} (D-08) — no new file read, no text matching.
  #
  # Every set comparison below is reduced to a SCALAR (a length compared against zero) before it
  # is compared. MEASURED on mikefarah yq v4.53.6 (the version installed here): the equality
  # operator does NOT deep-compare sequences — two byte-identical arrays compare false — so
  # comparing the two job-key lists directly with `==` would red on the unmutated tree. This
  # mirrors the reduction the existing POM-SKIP-HATCH/POM-RERUN whole-document rules already use
  # (a length compared against zero, never a sequence `==`).

  # WF-DEPLOY-ANCHOR — ENUMERATION: a non-vacuity floor, not a property, and a stated magic number
  # by nature — its only job is to stop WF-DEPLOY-NEEDS-CLOSED below from passing VACUOUSLY on a
  # workflow reduced to a single deploy job (an empty set of non-deploy jobs against an empty
  # needs array reads as "equal"). Same kind of floor as ci-wiring.test.sh's SUITE_COUNT >= 1.
  local dg_deploy_exists="false" dg_job_count
  if yq -e '.jobs | has("deploy")' <<< "${doc}" >/dev/null 2>&1; then
    dg_deploy_exists="true"
  fi
  dg_job_count="$(yq '.jobs | keys | length' <<< "${doc}" 2>/dev/null || echo 0)"
  if [ "${dg_deploy_exists}" != "true" ] || ! [ "${dg_job_count:-0}" -ge 4 ] 2>/dev/null; then
    echo "OFFENDER WF-DEPLOY-ANCHOR: ${wf_path} does not carry a deploy job backed by at least four total jobs in the document (found ${dg_job_count:-0} job(s), deploy present=${dg_deploy_exists}) — without this floor a workflow reduced to a single deploy job would satisfy WF-DEPLOY-NEEDS-CLOSED vacuously, empty set against empty set, and read as compliant"
    offenders=$((offenders + 1))
  else
    # WF-DEPLOY-NEEDS-CLOSED — PROPERTY, and the reason this plan exists. The deploy job's
    # dependency array, as a set, must equal the set of every OTHER job key in the file — the
    # deploy must wait on every job in the file, so a job that is added, renamed, or dropped from
    # the array is caught without anyone having enumerated it. A reviewer cannot defeat this by
    # adding a job under a name the suite has never heard of — that is exactly the move that
    # defeated every previous round (CR-05: the one-token `test-backend` removal from `deploy.needs`
    # left this suite at `Results: 28 passed, 0 failed` while `ci-wiring.test.sh` stayed at
    # `Results: 52 passed, 0 failed`).
    local dg_diff_json dg_missing dg_extra dg_missing_count dg_extra_count
    dg_diff_json="$(yq -o=json '
      ([.jobs | keys | .[] | select(. != "deploy")] | unique | sort) as $a |
      ([.jobs.deploy.needs] | flatten | unique | sort) as $b |
      {"missing_from_needs": ($a - $b), "extra_in_needs": ($b - $a)}
    ' <<< "${doc}")"
    dg_missing="$(yq '.missing_from_needs | join(",")' <<< "${dg_diff_json}")"
    dg_extra="$(yq '.extra_in_needs | join(",")' <<< "${dg_diff_json}")"
    dg_missing_count="$(yq '.missing_from_needs | length' <<< "${dg_diff_json}")"
    dg_extra_count="$(yq '.extra_in_needs | length' <<< "${dg_diff_json}")"
    if [ "$((dg_missing_count + dg_extra_count))" != "0" ]; then
      echo "OFFENDER WF-DEPLOY-NEEDS-CLOSED: ${wf_path}'s deploy job does not wait on every other job in the file — the deploy must wait on every job in the file, so a job that is added, renamed, or dropped from the array is caught: job(s) in the file the deploy does not wait on: [${dg_missing:-none}]; dependency entries naming no job that exists: [${dg_extra:-none}]"
      offenders=$((offenders + 1))
    fi

    # WF-DEPLOY-UNCONDITIONAL — PROPERTY: the deploy job's parsed key set carries no condition
    # key at all. Requiring absence rather than an allowed condition spelling means there is no
    # condition left to find: a rule forbidding one spelling is itself a spelling, and the next
    # round would arrive with a different one that neutralises the dependency array just as
    # completely. Completeness argument: a condition can only neutralise an edge on the job that
    # carries the condition, and WF-DEPLOY-NEEDS-CLOSED above forces the deploy to depend
    # DIRECTLY on every other job in the file — there is no intermediate gating job whose
    # condition could launder a failure through, so the only condition that can un-gate this
    # deploy is the deploy's own, and this rule forbids it outright. The two rules are a pair, and
    # neither is complete without the other. Cost, accepted deliberately: a legitimate condition
    # on the deploy job (a branch filter, say) reds this guard until it is deliberately allowed —
    # if one is genuinely needed, pin it as a whole value in the same commit as a healthy corpus
    # id, and the pinned value must contain no status-check function, since a condition with none
    # has the success-over-dependencies check applied automatically and is harmless.
    if yq -e '.jobs.deploy | has("if")' <<< "${doc}" >/dev/null 2>&1; then
      echo "OFFENDER WF-DEPLOY-UNCONDITIONAL: ${wf_path}'s deploy job declares its own if: condition — a dependent job whose condition contains a status-check function runs even when a job in its needs: array failed, which un-gates the deploy while the dependency array stays fully intact; no condition spelling is exempt because the rule forbids the key itself, not any one value"
      offenders=$((offenders + 1))
    fi

    # WF-DEPLOY-NEEDS-BACKEND — ENUMERATION kept for diagnosis, never for coverage: strictly
    # redundant given WF-DEPLOY-NEEDS-CLOSED above, but this is the exact fact TEST-07 and
    # TEST-08 rest on, and a red run should say so by name rather than making a reader derive it
    # from a set difference.
    if ! yq -e '[.jobs.deploy.needs] | flatten | any_c(. == "test-backend")' <<< "${doc}" >/dev/null 2>&1; then
      echo "OFFENDER WF-DEPLOY-NEEDS-BACKEND: ${wf_path}'s deploy job does not list test-backend in needs: — the binding can be perfect and still gate nothing"
      offenders=$((offenders + 1))
    fi

    # WF-GATING-CONTINUE-ON-ERROR — closed over the gating set: for every job named in the
    # deploy dependency array (not only test-backend, and not the steps sequence — CR-04's route
    # is a sibling of `steps`, not a member), a job-level continue-on-error key is an offender,
    # named with the job it was found on. A job with that key still reports failure but stops
    # blocking its dependents, so the deploy runs over a red job. This closes CR-04, which D-09
    # did not scope in — it is included because a version of the deploy-gate property that only
    # covered the job named in this phase would itself be a spelling.
    local dg_gating_job
    local -a dg_coe_jobs=()
    while IFS= read -r dg_gating_job; do
      [ -z "${dg_gating_job}" ] && continue
      if yq -e ".jobs.\"${dg_gating_job}\" // {} | has(\"continue-on-error\")" <<< "${doc}" >/dev/null 2>&1; then
        dg_coe_jobs+=("${dg_gating_job}")
      fi
    done < <(yq '[.jobs.deploy.needs] | flatten | .[]' <<< "${doc}" 2>/dev/null || true)
    if [ "${#dg_coe_jobs[@]}" -gt 0 ]; then
      local dg_coe_list
      dg_coe_list="$(IFS=,; echo "${dg_coe_jobs[*]}")"
      echo "OFFENDER WF-GATING-CONTINUE-ON-ERROR: ${wf_path} job(s) in the deploy dependency array declare a JOB-level continue-on-error — a failing job stops blocking its dependents, un-gating the deploy without any step ever changing: ${dg_coe_list}"
      offenders=$((offenders + 1))
    fi
  fi

  # WF-REAPER-SCOPE, parts 2+3 of 3 (D-05 / WR-03 — "never job- or workflow-level"): provable for
  # the first time because the job env and the workflow top-level env are DISTINCT parsed nodes
  # from the maven step's env above. The old whole-file occurrence count is deleted rather than
  # filtered: YAML comments are not in the parsed document at all, so the self-invalidating-count
  # hazard this suite used to guard against with a comment-stripped grep has no surface left.
  if yq -e '.jobs."test-backend".env // {} | has("TESTCONTAINERS_RYUK_DISABLED")' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER WF-REAPER-SCOPE: ${wf_path} test-backend JOB-level env also sets TESTCONTAINERS_RYUK_DISABLED — D-05 requires it on the maven step only, never job-level"
    offenders=$((offenders + 1))
  fi
  if yq -e '.env // {} | has("TESTCONTAINERS_RYUK_DISABLED")' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER WF-REAPER-SCOPE: ${wf_path} WORKFLOW-level env also sets TESTCONTAINERS_RYUK_DISABLED — D-05 requires it on the maven step only, never workflow-level"
    offenders=$((offenders + 1))
  fi

  # WF-ENV-CASCADE-CLOSED (84-15 / D-09) — PROPERTY, and its scope is stated in this comment
  # rather than left to the reader. GitHub Actions cascades a workflow-level env into every job and
  # a job-level env into every step of that job, so a variable declared at either level reaches the
  # maven step while WF-ENV-CLOSED above — scoped to the step's own env node — never sees it. Parts
  # 1 and 2 below generalise the WF-REAPER-SCOPE structure immediately above from one key name
  # (TESTCONTAINERS_RYUK_DISABLED) to every key: the test-backend job's own env node and the
  # workflow's top-level env node, read as two DISTINCT parsed nodes, must each carry no keys at
  # all. An empty allowed set makes every key an offender, so there is no key name a reviewer can
  # pick that this rule has not already covered.
  #
  # SCOPE, stated rather than assumed: the two nodes above are the cascade nodes that apply WHILE
  # THE JOB RUNS DIRECTLY ON THE RUNNER. That condition is not assumed — part 3 asserts it. A job
  # can declare a `container`, and both `container.env` (a third cascade node neither part 1 nor
  # part 2 names) and the image's OWN BAKED-IN ENV (which is not in this workflow document at all)
  # reach every step in that container while both env nodes above stay empty. This comment
  # deliberately does NOT claim the two env nodes are the complete set of places a variable can be
  # declared and still reach the step — `container.env` is a real, documented, static fourth
  # location that falsifies that claim, which an earlier draft of this plan made and which this
  # criterion exists to keep from recurring. Part 3 therefore requires the test-backend job to
  # declare no `container` node AT ALL — keyed off the node's mere presence, not off
  # `container.env`, so the string form (`container: image:tag`, which carries no env node but can
  # still ship env baked into the image) is caught too. The remainder — a container image's own
  # baked-in ENV, invisible to any rule over this parsed document — is a named residual, carried
  # forward into 84-17's residuals list, not claimed as closed here.
  local job_env_keys wf_env_keys
  job_env_keys="$(yq '.jobs."test-backend".env // {} | keys | join(",")' <<< "${doc}")"
  if [ -n "${job_env_keys}" ]; then
    echo "OFFENDER WF-ENV-CASCADE-CLOSED: ${wf_path} test-backend JOB-level env carries key(s) that cascade into every step of this job, including the maven step, without appearing in the maven step's own (closed) env node: ${job_env_keys} — a variable at this level reaches the step that runs the deploy gate; add it to this rule's allowed set for the job level in the same commit as a healthy corpus id proving it benign, and never widen the set to silence a red run"
    offenders=$((offenders + 1))
  fi
  wf_env_keys="$(yq '.env // {} | keys | join(",")' <<< "${doc}")"
  if [ -n "${wf_env_keys}" ]; then
    echo "OFFENDER WF-ENV-CASCADE-CLOSED: ${wf_path} WORKFLOW-level env carries key(s) that cascade into every job and step in the file, including the maven step, without appearing in the maven step's own (closed) env node: ${wf_env_keys} — add it to this rule's allowed set for the workflow level in the same commit as a healthy corpus id proving it benign, and never widen the set to silence a red run"
    offenders=$((offenders + 1))
  fi
  if yq -e '.jobs."test-backend" | has("container")' <<< "${doc}" >/dev/null 2>&1; then
    # container_repr is a single scalar for the offender line regardless of container SHAPE: the
    # map form's .image key, or (via //) the string form's own bare value — never the full node,
    # whose map form would otherwise print as multi-line JSON and break this suite's one-line-per-
    # offender convention.
    local container_repr
    container_repr="$(yq '.jobs."test-backend".container.image // (.jobs."test-backend".container | tostring)' <<< "${doc}" 2>/dev/null || true)"
    echo "OFFENDER WF-ENV-CASCADE-CLOSED: ${wf_path} test-backend job declares a container node (image: ${container_repr}) — container.env and the image's own baked-in ENV both reach every step, including the maven step, by a route neither this rule's two env nodes nor WF-ENV-CLOSED name; containerising this job is a legitimate but deliberate change that swaps the environment the deploy gate runs in for one this suite cannot read — close this route by keeping the job on the runner, or by extending this rule to read container.env as a fourth closed node and recording the image-ENV remainder as a residual, never by deleting this check to silence a red run"
    offenders=$((offenders + 1))
  fi

  # WF-ENV-INJECTION (84-15 / D-09) — deliberately NOT a property, and labelled honestly: a step
  # earlier in the test-backend job can write a variable into the job's environment file
  # ($GITHUB_ENV), and every later step — including the maven step — then sees it, with nothing in
  # the step's env node, the job's env node, or the workflow's env node to show for it. This rule
  # catches the route that IS visible in the parsed document: any step in the job whose run scalar
  # references $GITHUB_ENV. Its boundary, carried into 84-17's residuals list rather than left only
  # here: a third-party ACTION can export a variable through the same mechanism from inside the
  # action, where nothing in this workflow document names it at all — no rule over the parsed
  # document can close that remainder, so this arm closes the visible route and states the one it
  # does not.
  local env_injection_names
  env_injection_names="$(yq '[.[] | select(has("run")) | select(.run | test("GITHUB_ENV")) | .name] | join(",")' <<< "${steps_json}" 2>/dev/null || true)"
  if [ -n "${env_injection_names}" ]; then
    echo "OFFENDER WF-ENV-INJECTION: ${wf_path} step(s) write into the job's environment file (\$GITHUB_ENV), which every later step (including the maven step) then sees with nothing in any env node to show for it — a partial rule, since a third-party action can export the same way with nothing in this document naming it (84-17 residual): ${env_injection_names}"
    offenders=$((offenders + 1))
  fi

  if [ "${cls_found}" -eq 1 ]; then
    local cls_run cls_if
    cls_run="$(yq '.run // ""' <<< "${cls_step}")"
    cls_if="$(yq '.if // ""' <<< "${cls_step}")"

    # WF-CLASSIFIER-PATH (84-15 / WR-01) — PROPERTY: the classifier's own run: scalar, trimmed at
    # both ends, must equal CLASSIFIER_RUN_LINE EXACTLY, not merely contain it. The predecessor's
    # containment test passed on a superstring — a disabled-suffix path or a mention of the path
    # inside an echo both satisfy `grep -qF`, so the suite certified invocation by exact path while
    # checking something weaker. Pinning the whole value means a superstring, a prefix, or a suffix
    # are all differences rather than cases to enumerate. The one honest limit: a legitimate change
    # to this invocation reds the guard until the pinned literal is updated — intended, since this
    # value decides whether a failed build's diagnosis is trustworthy.
    local cls_run_trimmed
    cls_run_trimmed="$(sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' <<< "${cls_run}")"
    if [ "${cls_run_trimmed}" != "${CLASSIFIER_RUN_LINE}" ]; then
      echo "OFFENDER WF-CLASSIFIER-PATH: ${wf_path} classifier step's run: scalar does not equal exactly the pinned invocation — a superstring, a disabled-suffix path, or a mention inside an echo would all previously satisfy a mere containment test"
      offenders=$((offenders + 1))
    fi

    # WF-CLASSIFIER-GUARD (84-15 / WR-02) — PROPERTY: the guard, read from the CLASSIFIER STEP'S
    # OWN if key (asserting it anywhere in the job was the predecessor's original defect, letting a
    # sibling step's guard satisfy it), trimmed at both ends, must equal CLASSIFIER_GUARD EXACTLY.
    # The predecessor's containment test matched any expression containing a failure() call,
    # including its own negation, which satisfied the rule while running the classifier only on
    # green builds — the precise inverse of the rule's stated intent, and the previous round's
    # finding on this same rule reopened: the earlier fix corrected the rule's SCOPE (this step's
    # own key, not any step's) and left its SATISFIABILITY untouched. Pinning the whole value means
    # a negation, a prefix, or a superset expression are all differences rather than cases to
    # enumerate.
    local cls_if_trimmed
    cls_if_trimmed="$(sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' <<< "${cls_if}")"
    if [ "${cls_if_trimmed}" != "${CLASSIFIER_GUARD}" ]; then
      echo "OFFENDER WF-CLASSIFIER-GUARD: ${wf_path} classifier step's own if: key does not equal exactly the pinned guard — an unguarded, negated, or widened classifier can run on every build (including green ones) or never at all, and the suite would certify a property it no longer checks"
      offenders=$((offenders + 1))
    fi

    # WF-CLASSIFIER-ORDER: the two steps' indices in the parsed sequence, not line numbers — a
    # classifier running before the maven step would have no log to read.
    if [ "${maven_found}" -eq 1 ]; then
      local maven_idx cls_idx
      maven_idx="$(yq ". | to_entries | .[] | select(.value.name == \"${MAVEN_STEP_NAME}\") | .key" <<< "${steps_json}")"
      cls_idx="$(yq ". | to_entries | .[] | select(.value.name == \"${CLASSIFIER_STEP_NAME}\") | .key" <<< "${steps_json}")"
      if ! [ "${cls_idx:-0}" -gt "${maven_idx:-0}" ] 2>/dev/null; then
        echo "OFFENDER WF-CLASSIFIER-ORDER: ${wf_path} classifier step's index (${cls_idx}) is not greater than the maven step's index (${maven_idx}) in the parsed steps sequence — a classifier running first would have no log to read"
        offenders=$((offenders + 1))
      fi
    fi
  fi

  # WF-RETRY, action-shaped half (D-06): no retry-shaped GitHub Action or continue-on-error on
  # ANY step in the job — checked across the whole steps sequence, not just the maven/classifier
  # steps, since a retry could be bolted on as its own wrapping step.
  local retry_action_count continue_on_error_count
  retry_action_count="$(yq '[.[] | select(has("uses")) | select(.uses | test("retry"))] | length' <<< "${steps_json}")"
  continue_on_error_count="$(yq '[.[] | select(has("continue-on-error"))] | length' <<< "${steps_json}")"
  if [ "${retry_action_count:-0}" != "0" ] || [ "${continue_on_error_count:-0}" != "0" ]; then
    echo "OFFENDER WF-RETRY: ${wf_path} test-backend job attaches a retry mechanism (an action or a step-level continue-on-error) to the backend test step — D-06: a retry would mask a real regression, and the problem was never the redness. A hand-rolled shell loop around the maven invocation is caught separately by WF-RUN-BODY, since it changes the run body."
    offenders=$((offenders + 1))
  fi

  echo "SUMMARY offenders=${offenders}"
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
#
# DISABLE_SHAPE (WR-04, 84-12; loosened WR-03, 84-REVIEW.md round 4): the annotation is matched
# by SHAPE on a code line, not by one literal spelling. A bare `grep -m1 '@Disabled'` substring
# search missed the fully-qualified `@org.junit.jupiter.api.Disabled(...)` form entirely (a real,
# legal quarantine that D-03 must see), while ALSO false-flagging a conditional annotation like
# `@DisabledOnOs(...)` (not a quarantine at all -- OS-conditional execution) and a
# `// @Disabled ...` comment on an otherwise enabled class. The anchor requires the (optionally
# fully-qualified) annotation name to be followed by either an opening paren, end-of-line, or
# another annotation, which `OnOs`/`IfEnvironmentVariable`/etc. never are.
#
# WR-04's original anchor keyed "is this a real annotation, not a comment" to LINE POSITION —
# `@Disabled` had to be the first non-whitespace token on its own line — which is exactly what
# excluded a `//`-prefixed comment. But that anchor also excluded a legal one-line JUnit 5 style,
# `@Test @Disabled("flaky")` (or the reverse order), which never has `@Disabled` as the line's
# first token — the same CLASS of gap WR-04 closed for the fully-qualified spelling, reopened one
# anchor-shape later (84-REVIEW.md round 4, WR-03).
#
# The anchor is now keyed to ANNOTATION BOUNDARY instead of line position: the character
# immediately before `@(...)?Disabled` must be start-of-line or whitespace (true for both
# start-of-line and "another annotation followed by a space" cases), AND the text immediately
# after `Disabled` must be an opening paren, end-of-line, or another `@`-prefixed annotation.
# A commented-out `// @Disabled -- reason text` satisfies the "preceded by whitespace" half (the
# space after `//`) but fails the "followed by" half — "Disabled -- reason text" matches none of
# the three required continuations — so the comment shape stays excluded on the OTHER half of the
# same anchor, not by accident. Reproduced empirically for all four shapes: SameLineDisabledFixtureIT
# (candidates=1 — the gap this closes), CommentedDisabledFixtureIT and ConditionalDisabledFixtureIT
# (still candidates=0), FullyQualifiedDisabledFixtureIT (still candidates=1) — see the fixture
# harness below.
readonly DISABLE_SHAPE='(^|[[:space:]])@(org\.junit\.jupiter\.api\.)?Disabled([[:space:]]*\(|[[:space:]]*$|[[:space:]]+@)'

ledger_offenders() {
  local it_files="$1" todo_dir="$2"
  local offenders=0
  local candidates=0
  if [ -n "${it_files}" ]; then
    while IFS= read -r f; do
      [ -z "$f" ] && continue
      local disable_line
      disable_line="$(grep -m1 -E "${DISABLE_SHAPE}" "$f" || true)"
      [ -z "${disable_line}" ] && continue
      candidates=$((candidates + 1))
      local class
      class="$(basename "$f" .java)"

      # Reason extraction also admits the fully-qualified prefix (WR-04) -- a fully-qualified
      # @Disabled("...") must be read as carrying its reason, not misreported as bare, so a
      # correctly filed fully-qualified quarantine is not flagged with the WRONG offence.
      local reason
      reason="$(printf '%s' "${disable_line}" | sed -En 's/.*@(org\.junit\.jupiter\.api\.)?Disabled\([[:space:]]*"([^"]*)".*/\2/p')"
      if [ -z "${reason}" ]; then
        echo "OFFENDER ${class}: @Disabled carries no reason string (D-03 requires one)"
        offenders=$((offenders + 1))
        continue
      fi

      # Anchored to the class NAME, not an unanchored substring (WR-04 secondary finding): a todo
      # naming a differently-suffixed class (e.g. `FooITCase`) must not satisfy the requirement
      # for `FooIT`. The surrounding-character classes stand in for a word-boundary anchor
      # portably across BSD grep (macOS) and GNU grep (ubuntu-latest) without relying on `\b`.
      if ! grep -rlE "(^|[^A-Za-z0-9_])${class}([^A-Za-z0-9_]|$)" "${todo_dir}" >/dev/null 2>&1; then
        echo "OFFENDER ${class}: @Disabled with a reason but no todo under ${todo_dir} names it"
        offenders=$((offenders + 1))
      fi
    done <<< "${it_files}"
  fi
  echo "SUMMARY candidates=${candidates} offenders=${offenders}"
}

# ── 84-11 corpus fixture helpers ──────────────────────────────────────────────────────────────
# Generic, dependency-free primitives used ONLY by apply_bypass_mutation()/apply_healthy_mutation()
# below to derive synthetic fixtures from the LIVE pom/workflow files by textual mutation. These
# never touch ${POM}, ${CI_CLOUDRUN}, or ${CI_RAILWAY} themselves — every call site below passes a
# path under the corpus's own mktemp directory as both source (a fresh copy) and destination.
#
# Deriving fixtures from the live files (rather than committing frozen copies) is deliberate: a
# committed fixture pom would drift out of sync with the real one and start proving something
# about a file that no longer exists (see the header comment on CORPUS_FIXTURE_DIR below).
# Mutating them TEXTUALLY is equally deliberate — the whole claim under test is that text-level
# tricks no longer fool a parsed verdict, so the fixtures must be written the way a careless edit
# would actually be written.

# line_containing <file> <substring> — the first full line (whitespace included) containing
# substring, or empty if none. `|| true` absorbs grep's own "no match" exit code so a missing
# anchor cannot trip this suite's `set -euo pipefail` and abort mid-run instead of failing an
# assertion cleanly.
line_containing() { grep -F -- "$2" "$1" | head -1 || true; }

# indent_of <line> — the line's own leading whitespace, for building a sibling element/line at
# matching indentation (indentation is cosmetic to both XML and YAML, but keeping fixtures
# readable during debugging is cheap).
indent_of() { sed -E 's/^([[:space:]]*).*/\1/' <<< "$1"; }

# emit_range/emit_from/emit_without_range — line-number-addressed slices of a file, the building
# blocks every block-relocation mutation below is composed from.
emit_range() { sed -n "$2,$3p" "$1"; }
emit_from() { sed -n "$2,\$p" "$1"; }
emit_without_range() {
  local file="$1" start="$2" end="$3"
  [ "${start}" -gt 1 ] && emit_range "${file}" 1 $((start - 1))
  emit_from "${file}" $((end + 1))
  return 0
}

# insert_before_pattern <content> <pattern> <insert> — prints content with insert (which may
# itself be multi-line) placed immediately before the first line matching pattern (an awk
# extended regex). BSD awk (macOS's `-v`) rejects a raw embedded newline inside a -v assignment
# ("newline in string"); GNU awk tolerates it. Encoding newlines as a sentinel before crossing the
# -v boundary and splitting them back out inside the awk program is portable on both.
insert_before_pattern() {
  local content="$1" pattern="$2" insert="$3"
  local insert_enc
  insert_enc="${insert//$'\n'/@@NL@@}"
  awk -v pat="${pattern}" -v ins="${insert_enc}" '
    !done && $0 ~ pat {
      n = split(ins, parts, "@@NL@@")
      for (i = 1; i <= n; i++) print parts[i]
      done = 1
    }
    { print }
  ' <<< "${content}"
}

# insert_after_line_number <file> <dst> <lineno> <text> — writes file to dst with text inserted
# as new line(s) immediately after line number lineno.
insert_after_line_number() {
  local file="$1" dst="$2" lineno="$3" text="$4"
  {
    emit_range "${file}" 1 "${lineno}"
    printf '%s\n' "${text}"
    emit_from "${file}" $((lineno + 1))
  } > "${dst}"
}

# literal_replace <src> <dst> <old1> <new1> [<old2> <new2> ...] — copies src to dst, then applies
# each old/new pair as a LITERAL (non-regex) first-occurrence substring replace, in order.
#
# Uses perl's index()/substr(), not bash's ${var/pattern/replacement}: the bash form was measured
# to take multiple seconds on a pattern containing regex-special characters such as `()` and `==`
# (both appear in this suite's own workflow fixtures) — a glob-engine pathology triggered by the
# pattern's content, not by file size. perl's index/substr never invokes a regex engine at all,
# so it is immune to that pathology by construction, and cannot ever apply MORE than the intended
# first-occurrence replacement the way an unanchored regex substitution could.
literal_replace() {
  local src="$1" dst="$2"
  shift 2
  cp "${src}" "${dst}"
  while [ "$#" -ge 2 ]; do
    OLDSTR="$1" NEWSTR="$2" TARGET="${dst}" perl -e '
      my $file = $ENV{TARGET};
      open(my $fh, "<", $file) or die $!;
      local $/;
      my $content = <$fh>;
      close $fh;
      my $old = $ENV{OLDSTR};
      my $new = $ENV{NEWSTR};
      my $idx = index($content, $old);
      if ($idx >= 0) {
        substr($content, $idx, length($old), $new);
      }
      open(my $out, ">", $file) or die $!;
      print $out $content;
      close $out;
    '
    shift 2
  done
}

# pom_failsafe_bounds <file> — prints "START END" line numbers (1-indexed, inclusive) of the
# maven-failsafe-plugin <plugin>...</plugin> element, located by finding its artifactId line and
# walking outward to the nearest enclosing <plugin>/</plugin> tags. Both pom <plugin> elements
# open with the identical bare text "<plugin>", so this walks from the artifactId line rather
# than matching that text directly, which would ambiguously match spring-boot-maven-plugin's
# element instead (the FIRST occurrence in the document).
pom_failsafe_bounds() {
  local file="$1"
  local artifact_line
  artifact_line="$(grep -n '<artifactId>maven-failsafe-plugin</artifactId>' "${file}" | head -1 | cut -d: -f1 || true)"
  local start_line end_rel end_line
  start_line="$(sed -n "1,${artifact_line}p" "${file}" | grep -n '^[[:space:]]*<plugin>[[:space:]]*$' | tail -1 | cut -d: -f1 || true)"
  end_rel="$(sed -n "${artifact_line},\$p" "${file}" | grep -n '</plugin>' | head -1 | cut -d: -f1 || true)"
  end_line=$((artifact_line + end_rel - 1))
  printf '%s %s\n' "${start_line}" "${end_line}"
}

# wf_step_bounds <file> <step-name> — prints "START END" line numbers (1-indexed, inclusive) of
# a step block within the test-backend job, located by a literal (index()-style, not regex)
# match of its `- name: <step-name>` line, bounded by the next `- name:` line or the next
# 2-space-indented job key (whichever comes first).
wf_step_bounds() {
  local file="$1" start_name="$2"
  awk -v start_name="${start_name}" '
    BEGIN { in_block = 0; start = 0; end = 0 }
    {
      if (!in_block && index($0, "- name: " start_name) > 0) { start = NR; in_block = 1; next }
      if (in_block && (index($0, "- name: ") > 0 || $0 ~ /^  [A-Za-z0-9_-]+:/)) {
        end = NR - 1
        exit
      }
    }
    END {
      if (in_block && end == 0) end = NR
      print start, end
    }
  ' "${file}"
}

# apply_bypass_mutation <id> <src> <dst> — copies src (a fresh copy of the live pom or workflow
# file) to dst, applying the ONE named textual mutation for id. Adding a new spelling means
# adding one BYPASS_CORPUS array entry (below) and one branch here — no assertion count changes.
#
# Every mutation is the SMALLEST edit that produces its named spelling: a mutation that changes
# more than the thing it is named for makes a red result ambiguous about which rule caught it.
apply_bypass_mutation() {
  local id="$1" src="$2" dst="$3"
  case "${id}" in
    pom-relocate-bare)
      local fs_start fs_end fs_block without insert_text result
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      fs_block="$(emit_range "${src}" "${fs_start}" "${fs_end}")"
      without="$(emit_without_range "${src}" "${fs_start}" "${fs_end}")"
      insert_text="$(printf '    <pluginManagement>\n      <plugins>\n%s\n      </plugins>\n    </pluginManagement>' "${fs_block}")"
      result="$(insert_before_pattern "${without}" '</build>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    pom-relocate-trailing-comment)
      local fs_start fs_end fs_block without insert_text result
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      fs_block="$(emit_range "${src}" "${fs_start}" "${fs_end}")"
      without="$(emit_without_range "${src}" "${fs_start}" "${fs_end}")"
      insert_text="$(printf '    <pluginManagement>\n      <plugins>  <!-- pins -->\n%s\n      </plugins>\n    </pluginManagement>' "${fs_block}")"
      result="$(insert_before_pattern "${without}" '</build>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    pom-relocate-multiline-comment)
      local fs_start fs_end fs_block without insert_text result
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      fs_block="$(emit_range "${src}" "${fs_start}" "${fs_end}")"
      without="$(emit_without_range "${src}" "${fs_start}" "${fs_end}")"
      insert_text="$(printf '    <pluginManagement> <!-- start of a\n         multiline comment -->\n      <plugins>\n%s\n      </plugins>\n    </pluginManagement>' "${fs_block}")"
      result="$(insert_before_pattern "${without}" '</build>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    pom-exec-configuration-attributed)
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<id>integration-tests</id>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<configuration combine.children="append">\n%s  <skip>false</skip>\n%s</configuration>' "${old_line}" "${indent}" "${indent}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-skipITs)
      local old_line new_line
      old_line="$(line_containing "${src}" 'mvn --batch-mode verify 2>&1')"
      new_line="$(sed 's/verify 2>&1/verify -DskipITs 2>\&1/' <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-maven-test-skip)
      local old_line new_line
      old_line="$(line_containing "${src}" 'mvn --batch-mode verify 2>&1')"
      new_line="$(sed 's/verify 2>&1/verify -Dmaven.test.skip 2>\&1/' <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-or-true)
      local old_line new_line
      old_line="$(line_containing "${src}" 'tee "${RUNNER_TEMP}/backend-tests.log"')"
      new_line="${old_line} || true"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-semicolon-exit-0)
      local old_line new_line
      old_line="$(line_containing "${src}" 'tee "${RUNNER_TEMP}/backend-tests.log"')"
      new_line="${old_line} ; exit 0"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-drop-pipefail)
      local old_line
      old_line="$(line_containing "${src}" 'set -o pipefail')"
      literal_replace "${src}" "${dst}" "${old_line}"$'\n' ""
      ;;
    pom-relocate-into-profile)
      local fs_start fs_end fs_block without insert_text result
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      fs_block="$(emit_range "${src}" "${fs_start}" "${fs_end}")"
      without="$(emit_without_range "${src}" "${fs_start}" "${fs_end}")"
      insert_text="$(printf '  <profiles>\n    <profile>\n      <id>run-failsafe</id>\n      <build>\n        <plugins>\n%s\n        </plugins>\n      </build>\n    </profile>\n  </profiles>' "${fs_block}")"
      result="$(insert_before_pattern "${without}" '</project>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    pom-second-declaration)
      local fs_start fs_end fs_block content insert_text result
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      fs_block="$(emit_range "${src}" "${fs_start}" "${fs_end}")"
      content="$(cat "${src}")"
      insert_text="$(printf '  <profiles>\n    <profile>\n      <id>duplicate-failsafe</id>\n      <build>\n        <plugins>\n%s\n        </plugins>\n      </build>\n    </profile>\n  </profiles>' "${fs_block}")"
      result="$(insert_before_pattern "${content}" '</project>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    pom-exec-configuration-bare)
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<id>integration-tests</id>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<configuration>\n%s  <skip>false</skip>\n%s</configuration>' "${old_line}" "${indent}" "${indent}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-failIfNoTests-false)
      local old_line new_line
      old_line="$(line_containing "${src}" '<failIfNoTests>true</failIfNoTests>')"
      new_line="${old_line/true/false}"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    pom-drop-verify-goal)
      local it_num verify_num it_line verify_line old_block
      it_num="$(grep -n '<goal>integration-test</goal>' "${src}" | head -1 | cut -d: -f1 || true)"
      verify_num="$(grep -n '<goal>verify</goal>' "${src}" | head -1 | cut -d: -f1 || true)"
      it_line="$(sed -n "${it_num}p" "${src}")"
      verify_line="$(sed -n "${verify_num}p" "${src}")"
      old_block="$(printf '%s\n%s' "${it_line}" "${verify_line}")"
      literal_replace "${src}" "${dst}" "${old_block}" "${it_line}"
      ;;
    pom-version-above-artifactid)
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<artifactId>maven-failsafe-plugin</artifactId>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s<version>3.5.2</version>\n%s' "${indent}" "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-skip-hatch)
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<classesDirectory>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<disabledWithoutDocker>true</disabledWithoutDocker>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-rerun-knob)
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<classesDirectory>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<rerunFailingTestsCount>2</rerunFailingTestsCount>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-config-skip-knob)
      # 84-16: the skip knob inside the Failsafe <configuration> — the original 2026-08-17 defect
      # shape reached through a node the guard never read before POM-CONFIG-KEYSET closed it.
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<classesDirectory>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<skip>true</skip>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-config-ignore-failures)
      # 84-16: an ignore-test-failures knob in the same Failsafe <configuration> node — the ITs
      # run, report failures, and verify still exits zero.
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<classesDirectory>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<testFailureIgnore>true</testFailureIgnore>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-skip-maven-property)
      # 84-16: the skip knob defined as a maven property (outside the Failsafe element entirely)
      # rather than inside its configuration — the route POM-CONFIG-KEYSET's closed set cannot see,
      # caught instead by the whole-document POM-SKIP-PROPERTY shape rule.
      local old_line new_block
      old_line="$(line_containing "${src}" '<java.version>21</java.version>')"
      new_block="$(printf '%s\n    <failsafe.skip>true</failsafe.skip>' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-plugin-inherited-key)
      # 84-16: a plugin-element-level key outside POM-PLUGIN-KEYSET's closed set — <inherited> is a
      # real Maven <plugin> child element, named nowhere else in this suite.
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<artifactId>maven-failsafe-plugin</artifactId>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<inherited>false</inherited>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    pom-config-argline-key)
      # 84-16: a real Failsafe configuration parameter (JVM argument line) that no rule in this
      # suite, this plan, or the review names — the id that locks the PROPERTY rather than any
      # spelling: it is what a future round would have to delete to reintroduce this class.
      local old_line indent new_block
      old_line="$(line_containing "${src}" '<classesDirectory>')"
      indent="$(indent_of "${old_line}")"
      new_block="$(printf '%s\n%s<argLine>-Xmx2g</argLine>' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-ryuk-job-level)
      local ryuk_line perm_line new_perm_block
      ryuk_line="$(line_containing "${src}" 'TESTCONTAINERS_RYUK_DISABLED: "true"')"
      perm_line="$(line_containing "${src}" 'contents: read')"
      new_perm_block="$(printf '%s\n    env:\n      TESTCONTAINERS_RYUK_DISABLED: "true"' "${perm_line}")"
      literal_replace "${src}" "${dst}" \
        "${ryuk_line}"$'\n' "" \
        "${perm_line}" "${new_perm_block}"
      ;;
    wf-if-failure-relocated)
      local cls_name_line cls_if_line old1 new1 old2 new2
      cls_name_line="$(line_containing "${src}" 'name: Classify backend test failure')"
      cls_if_line="$(line_containing "${src}" 'if: failure() && steps.backend-tests.outcome')"
      old1="$(printf '%s\n%s' "${cls_name_line}" "${cls_if_line}")"
      new1="${cls_name_line}"
      old2="$(line_containing "${src}" 'test-frontend:')"
      new2="$(printf '      - name: Sibling guard holder for relocated failure guard\n        if: failure()\n        run: echo noop\n\n%s' "${old2}")"
      literal_replace "${src}" "${dst}" "${old1}" "${new1}" "${old2}" "${new2}"
      ;;
    wf-maven-args-it-test)
      local old_line new_block
      old_line="$(line_containing "${src}" 'SPRING_PROFILES_ACTIVE: it')"
      new_block="$(printf '%s\n          MAVEN_ARGS: "-Dit.test=SomeIT"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-hand-rolled-retry)
      local old_line indent trimmed new_line
      old_line="$(line_containing "${src}" 'mvn --batch-mode verify 2>&1')"
      indent="$(indent_of "${old_line}")"
      trimmed="$(sed -E 's/^[[:space:]]*//' <<< "${old_line}")"
      new_line="${indent}for i in 1 2 3; do ${trimmed} && break; done"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-classifier-before-maven)
      local maven_start maven_end cls_start cls_end
      read -r maven_start maven_end < <(wf_step_bounds "${src}" 'Run backend unit + Testcontainers ITs')
      read -r cls_start cls_end < <(wf_step_bounds "${src}" 'Classify backend test failure')
      {
        emit_range "${src}" 1 $((maven_start - 1))
        emit_range "${src}" "${cls_start}" "${cls_end}"
        emit_range "${src}" "${maven_start}" "${maven_end}"
        emit_from "${src}" $((cls_end + 1))
      } > "${dst}"
      ;;
    wf-drop-shell-bash)
      local id_line shell_line old_block new_block
      id_line="$(line_containing "${src}" 'id: backend-tests')"
      shell_line="$(line_containing "${src}" 'shell: bash')"
      old_block="$(printf '%s\n%s' "${id_line}" "${shell_line}")"
      new_block="${id_line}"
      literal_replace "${src}" "${dst}" "${old_block}" "${new_block}"
      ;;
    wf-classifier-path-renamed)
      local old_line new_line
      old_line="$(line_containing "${src}" 'scripts/ci-classify-backend-failure.sh')"
      new_line="${old_line/ci-classify-backend-failure.sh/ci-classify-backend-failure-renamed.sh}"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-deploy-drops-test-backend)
      # 84-14 / CR-05: the exact one-token edit reproduced in 84-VERIFICATION.md — removing
      # test-backend from the deploy dependency array left the pre-84-14 suite at 28/0.
      local old_line new_line
      old_line="$(line_containing "${src}" 'needs: [test-backend, test-frontend, test-scripts]')"
      new_line="$(sed 's/needs: \[test-backend, test-frontend, test-scripts\]/needs: [test-frontend, test-scripts]/' <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-deploy-needs-emptied)
      local old_line new_line
      old_line="$(line_containing "${src}" 'needs: [test-backend, test-frontend, test-scripts]')"
      new_line="$(sed 's/needs: \[test-backend, test-frontend, test-scripts\]/needs: []/' <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-new-ungated-job)
      # Locks the PROPERTY rather than the spelling: a job named nowhere in this suite, this
      # plan, or any prior review, added without being wired into the deploy dependency array.
      local deploy_line new_block
      deploy_line="$(line_containing "${src}" '  deploy:')"
      new_block="$(printf '  wf-new-ungated-job-fixture:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo hi\n\n%s' "${deploy_line}")"
      literal_replace "${src}" "${dst}" "${deploy_line}" "${new_block}"
      ;;
    wf-job-continue-on-error)
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    continue-on-error: true' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-deploy-if-always)
      # The always-shaped condition: one line, and the deploy runs over a red backend test job
      # with the dependency array still fully intact.
      local old_line new_block
      old_line="$(line_containing "${src}" '  deploy:')"
      new_block="$(printf '%s\n    if: ${{ always() }}' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-deploy-if-status-alternation)
      # Locks the PROPERTY rather than the spelling on the condition side: a condition built from
      # an alternation of two status-check functions, neither the always-shaped one — the rule
      # forbids the key, not a condition value, so a second shape must be caught with nothing added.
      local old_line new_block
      old_line="$(line_containing "${src}" '  deploy:')"
      new_block="$(printf '%s\n    if: ${{ success() || failure() }}' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-run-body-trailing-exit)
      # 84-15: a bare exit 0 on its own line after the verify line — WF-RUN-BODY's motivating
      # finding. Left this suite at 28/0 pre-84-15 while making the step's exit status
      # unconditionally zero.
      local old_line new_line
      old_line="$(line_containing "${src}" 'tee "${RUNNER_TEMP}/backend-tests.log"')"
      new_line="$(printf '%s\n          exit 0' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-run-body-set-plus-e)
      # 84-15: set +e paired with a trailing exit — the same laundering outcome via a different
      # spelling, closed by the same whole-body constraint rather than a second enumerated rule.
      local pipefail_line indent new_pipefail_block old_line new_line
      pipefail_line="$(line_containing "${src}" 'set -o pipefail')"
      indent="$(indent_of "${pipefail_line}")"
      new_pipefail_block="$(printf '%sset +e\n%s' "${indent}" "${pipefail_line}")"
      old_line="$(line_containing "${src}" 'tee "${RUNNER_TEMP}/backend-tests.log"')"
      new_line="$(printf '%s\n%sexit 0' "${old_line}" "${indent}")"
      literal_replace "${src}" "${dst}" "${pipefail_line}" "${new_pipefail_block}" "${old_line}" "${new_line}"
      ;;
    wf-run-body-err-trap)
      # 84-15: an ERR trap that exits zero — a third spelling of the same laundering outcome.
      local old_line indent new_line
      old_line="$(line_containing "${src}" 'tee "${RUNNER_TEMP}/backend-tests.log"')"
      indent="$(indent_of "${old_line}")"
      new_line="$(printf '%strap "exit 0" ERR\n%s' "${indent}" "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-pipefail-commented)
      # 84-15: the pipefail line replaced by a comment carrying the same text — satisfied the
      # deleted WF-PIPEFAIL rule, which read the raw (not comment-stripped) scalar.
      local old_line indent new_line
      old_line="$(line_containing "${src}" 'set -o pipefail')"
      indent="$(indent_of "${old_line}")"
      new_line="${indent}# set -o pipefail"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-classifier-path-superstring)
      # 84-15 / WR-01: a superstring of the pinned path (a disabled suffix) — satisfied the
      # deleted containment test (`grep -qF`) while invoking a different, nonexistent script.
      local old_line new_line
      old_line="$(line_containing "${src}" 'ci-classify-backend-failure.sh "')"
      new_line="${old_line/ci-classify-backend-failure.sh /ci-classify-backend-failure.sh.disabled }"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-classifier-guard-negated)
      # 84-15 / WR-02: the guard negated — satisfied the deleted containment test (any expression
      # containing a failure() call) while running the classifier only on GREEN builds, the
      # precise inverse of the rule's intent.
      local old_line indent new_line
      old_line="$(line_containing "${src}" "if: failure() && steps.backend-tests.outcome == 'failure'")"
      indent="$(indent_of "${old_line}")"
      new_line="${indent}if: '!(failure() && steps.backend-tests.outcome == ''failure'')'"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    wf-env-extra-key)
      # 84-15: a third key on the maven step's own env — the route WF-ENV-CLOSED replaces the
      # key-name ban with. Also the exact WR-06 heap-setting spelling, now correctly caught as an
      # unreviewed env change rather than misdescribed as a skip flag.
      local old_line new_block
      old_line="$(line_containing "${src}" 'TESTCONTAINERS_RYUK_DISABLED: "true"')"
      new_block="$(printf '%s\n          MAVEN_OPTS: "-Xmx2g"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-env-cascade-job-level)
      # 84-15: a maven-arguments variable declared at the test-backend JOB level — reaches the
      # maven step without appearing in its own (closed) env node.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    env:\n      MAVEN_ARGS: "-Dit.test=SomeIT"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-env-cascade-workflow-level)
      # 84-15: a maven-options variable declared at the WORKFLOW top level — the other cascade
      # node, proven on this file rather than only the sibling one.
      local old_line new_block
      old_line="$(line_containing "${src}" 'workflow_dispatch:')"
      new_block="$(printf '%s\n\nenv:\n  MAVEN_OPTS: "-Dfoo=bar"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-env-cascade-job-unrelated-key)
      # 84-15: locks the CLOSED NODE rather than the two key names — an ordinary-looking variable
      # at the job level, named nowhere else in this suite, must red exactly as a maven one does.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    env:\n      UMBRELLA_CORPORATION_FEATURE_FLAG: "on"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-container-map-form)
      # 84-15: a map-form container on the test-backend job, carrying an env key that restricts
      # the integration-test set via container.env — a route neither env-closure part names.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    container:\n      image: eclipse-temurin:21-jdk\n      env:\n        MAVEN_ARGS: "-Dit.test=SomeIT"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-container-string-form)
      # 84-15: the string-form container (`container: image:tag`) — carries no env node at all,
      # proving part 3 keys off the container node's mere PRESENCE, not off container.env.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    container: eclipse-temurin:21-jdk' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    wf-env-injection)
      # 84-15: a step before the maven step that writes into the job's environment file
      # ($GITHUB_ENV) — the visible half of WF-ENV-INJECTION's deliberately partial coverage.
      local old_line new_block
      old_line="$(line_containing "${src}" '- name: Run backend unit + Testcontainers ITs')"
      new_block="$(printf '      - name: Export a variable for later steps\n        run: echo "MAVEN_ARGS=-Dit.test=SomeIT" >> "$GITHUB_ENV"\n%s' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    *)
      echo "FATAL: apply_bypass_mutation — unknown bypass id '${id}'" >&2
      exit 2
      ;;
  esac
}

# apply_healthy_mutation <id> <src> <dst> — same contract as apply_bypass_mutation, for the
# HEALTHY_CORPUS: every mutation here MUST leave the shipped verdict at zero offenders.
apply_healthy_mutation() {
  local id="$1" src="$2" dst="$3"
  case "${id}" in
    healthy-baseline)
      cp "${src}" "${dst}"
      ;;
    healthy-pom-comment-odd-place)
      local fs_start fs_end
      read -r fs_start fs_end < <(pom_failsafe_bounds "${src}")
      insert_after_line_number "${src}" "${dst}" "${fs_start}" '        <!-- comment in an odd place -->'
      ;;
    healthy-pom-attribute-order)
      local l1 l2 line1 line2
      l1="$(grep -n '<project ' "${src}" | head -1 | cut -d: -f1 || true)"
      l2=$((l1 + 1))
      line1="$(sed -n "${l1}p" "${src}")"
      line2="$(sed -n "${l2}p" "${src}")"
      {
        emit_range "${src}" 1 $((l1 - 1))
        printf '%s\n%s\n' "${line2}" "${line1}"
        emit_from "${src}" $((l2 + 1))
      } > "${dst}"
      ;;
    healthy-pom-whitespace-reflow)
      local fail_num dir_num fail_line dir_line
      fail_num="$(grep -n '<failIfNoTests>true</failIfNoTests>' "${src}" | head -1 | cut -d: -f1 || true)"
      dir_num="$(grep -n '<classesDirectory>' "${src}" | head -1 | cut -d: -f1 || true)"
      fail_line="$(sed -n "${fail_num}p" "${src}")"
      dir_line="$(sed -n "${dir_num}p" "${src}")"
      # Swaps the two config VALUES at their existing positions (reordering the two children in
      # effect) and adds indentation to both — proves order- and whitespace-independence, which
      # the pre-84-09 text-region extractor could not survive (84-09-PLAN.md parser_decision).
      {
        emit_range "${src}" 1 $((fail_num - 1))
        printf '  %s\n' "${dir_line}"
        emit_range "${src}" $((fail_num + 1)) $((dir_num - 1))
        printf '  %s\n' "${fail_line}"
        emit_from "${src}" $((dir_num + 1))
      } > "${dst}"
      ;;
    healthy-pom-unrelated-plugin)
      local content insert_text result
      content="$(cat "${src}")"
      insert_text='      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-checkstyle-plugin</artifactId>
      </plugin>'
      result="$(insert_before_pattern "${content}" '</plugins>' "${insert_text}")"
      printf '%s\n' "${result}" > "${dst}"
      ;;
    healthy-pom-config-comment)
      # 84-16: a comment placed INSIDE the Failsafe <configuration> node — a comment is not a key
      # to a parser, so POM-CONFIG-KEYSET's closed set must stay silent on it.
      local old_line new_block
      old_line="$(line_containing "${src}" '<failIfNoTests>true</failIfNoTests>')"
      new_block="$(printf '%s\n          <!-- comment inside the Failsafe configuration node -->' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-pom-config-reorder-reindent)
      # 84-16: the two Failsafe configuration keys in the opposite order, reindented with tabs
      # (a distinct mutation from healthy-pom-whitespace-reflow's 2-space reflow) — proves
      # POM-CONFIG-KEYSET's key-SET comparison is order- and whitespace-independent, dedicated to
      # locking this property under the new 84-16 rules rather than reusing the pre-existing fixture.
      local fail_num dir_num fail_line dir_line
      fail_num="$(grep -n '<failIfNoTests>true</failIfNoTests>' "${src}" | head -1 | cut -d: -f1 || true)"
      dir_num="$(grep -n '<classesDirectory>' "${src}" | head -1 | cut -d: -f1 || true)"
      fail_line="$(sed -E 's/^[[:space:]]*//' <<< "$(sed -n "${fail_num}p" "${src}")")"
      dir_line="$(sed -E 's/^[[:space:]]*//' <<< "$(sed -n "${dir_num}p" "${src}")")"
      {
        emit_range "${src}" 1 $((fail_num - 1))
        printf '\t\t%s\n' "${dir_line}"
        emit_range "${src}" $((fail_num + 1)) $((dir_num - 1))
        printf '\t\t%s\n' "${fail_line}"
        emit_from "${src}" $((dir_num + 1))
      } > "${dst}"
      ;;
    healthy-wf-yaml-comment)
      # The exact edit the OLD whole-file reaper occurrence count would have reddened on a
      # correct file: a comment naming TESTCONTAINERS_RYUK_DISABLED is not an occurrence of the
      # key itself to a parser, but was to a text-matching count.
      local old_line new_block
      old_line="$(line_containing "${src}" '- name: Run backend unit')"
      new_block="$(printf '      # TESTCONTAINERS_RYUK_DISABLED is intentionally set on this step only (see below)\n%s' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-wf-quote-style)
      # Single- vs double-quoted YAML scalars are IDENTICAL to a parser; a regex keyed on one
      # quote style was not.
      local old_line new_line
      old_line="$(line_containing "${src}" 'TESTCONTAINERS_RYUK_DISABLED: "true"')"
      new_line="$(sed "s/\"true\"/'true'/" <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    healthy-wf-extra-step)
      local old_line new_block
      old_line="$(line_containing "${src}" 'test-frontend:')"
      new_block="$(printf '      - name: Print backend job summary (unrelated, healthy addition)\n        run: echo "backend tests finished"\n\n%s' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-wf-needs-reordered)
      # The false-RED lock for WF-DEPLOY-NEEDS-CLOSED: a set comparison must be order-independent.
      local old_line new_line
      old_line="$(line_containing "${src}" 'needs: [test-backend, test-frontend, test-scripts]')"
      new_line="$(sed 's/needs: \[test-backend, test-frontend, test-scripts\]/needs: [test-scripts, test-backend, test-frontend]/' <<< "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_line}"
      ;;
    healthy-wf-nondeploy-if)
      # Locks WF-DEPLOY-UNCONDITIONAL's scope: a condition key on a job with no dependency array
      # (test-frontend) gates nothing, so the rule must stay silent on it rather than banning the
      # key across the whole file.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-frontend:')"
      new_block="$(printf '%s\n    if: ${{ always() }}' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-wf-retry-comment)
      # 84-15 / WR-05: a comment inside the maven step's run scalar containing the word "retry" —
      # the exact false-RED the deleted hand-rolled-retry text probe used to produce, now
      # impossible because the probe that produced it is gone.
      local old_line new_block
      old_line="$(line_containing "${src}" 'set -o pipefail')"
      new_block="$(printf '%s\n          # This step must never retry the maven invocation (D-06).' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-wf-env-reorder-requote)
      # 84-15: the maven step's two env keys in the opposite order, with one value's quote style
      # changed — WF-ENV-CLOSED compares the key SET (sorted, joined), so order and quoting must
      # not matter.
      local line1 line2
      line1="$(grep -n 'SPRING_PROFILES_ACTIVE: it$' "${src}" | head -1 | cut -d: -f1)"
      line2="$(grep -n 'TESTCONTAINERS_RYUK_DISABLED: "true"' "${src}" | head -1 | cut -d: -f1)"
      {
        emit_range "${src}" 1 $((line1 - 1))
        printf '          TESTCONTAINERS_RYUK_DISABLED: '"'"'true'"'"'\n'
        emit_range "${src}" $((line1 + 1)) $((line2 - 1))
        printf '          SPRING_PROFILES_ACTIVE: it\n'
        emit_from "${src}" $((line2 + 1))
      } > "${dst}"
      ;;
    healthy-wf-deploy-job-env)
      # 84-15: an env key on the DEPLOY job — proves WF-ENV-CASCADE-CLOSED is scoped to the
      # nodes that actually reach maven (test-backend job + workflow top level), not banned
      # across the document.
      local old_line new_block
      old_line="$(line_containing "${src}" '  deploy:')"
      new_block="$(printf '%s\n    env:\n      DEPLOY_ONLY_FLAG: "on"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    healthy-wf-deploy-container)
      # 84-15: a container node on the DEPLOY job — proves part 3 is scoped to the job that runs
      # the deploy gate (test-backend), not to the document.
      local old_line new_block
      old_line="$(line_containing "${src}" '  deploy:')"
      new_block="$(printf '%s\n    container: node:24-alpine' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
    *)
      echo "FATAL: apply_healthy_mutation — unknown healthy id '${id}'" >&2
      exit 2
      ;;
  esac
}

echo "=== failsafe-binding.test.sh ==="
echo

# ── Binding integrity (1-7) ───────────────────────────────────────────────────────────────────
echo "[binding] backend/pom.xml still carries a complete Failsafe binding..."

assert_file_exists "[binding] ${POM} exists" "${POM}"

# D-08 non-vacuity anchor — checked before any parsed verdict below is trusted (pom_anchor_ok's
# header comment has the full rationale: yq -p=xml returns null at exit 0 on a malformed or
# truncated pom, which must never read as a clean parse).
if ! POM_JSON="$(pom_json "${POM}")"; then
  echo "  FAIL: [binding] parser anchor — yq could not parse ${POM} as XML at all"
  FAIL_COUNT=$((FAIL_COUNT + 1))
  POM_JSON=""
elif pom_anchor_ok "${POM_JSON}"; then
  echo "  PASS: [binding] parser anchor — parsed ${POM} carries artifactId=${POM_EXPECTED_ARTIFACT_ID} and a spring-boot-maven-plugin entry under .project.build.plugins"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [binding] parser anchor — parsed ${POM} is missing the artifactId/spring-boot-maven-plugin anchor"
  echo "        A mangled or truncated pom can parse to an empty result at exit 0; this anchor"
  echo "        stops that from being mistaken for a clean parse."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# D-08 (84-10): every remaining structural rule about backend/pom.xml — declaration uniqueness,
# goal bindings, failIfNoTests, classesDirectory, local version absence, execution-level
# configuration (WR-01), the disabledWithoutDocker escape hatch, and the rerun knob — is decided
# by PARSING ${POM} with yq inside pom_binding_offenders, never by line/regex matching against its
# text. This single aggregate call replaces what used to be eight separate text-based assertions
# fed by the awk-based BUILD_PLUGINS/FS_BLOCK region extractors (deleted in 84-10) — see the
# function's own header comment for why each of its rules is scoped to a parsed subtree rather
# than a text region.
POM_BINDING_OUT="$(pom_binding_offenders "${POM}" "${POM_JSON}")"
POM_BINDING_OFFENDER_LINES="$(grep '^OFFENDER ' <<< "${POM_BINDING_OUT}" || true)"
POM_BINDING_OFFENDERS="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${POM_BINDING_OUT}")"
if [ -n "${POM_BINDING_OFFENDER_LINES}" ]; then
  while IFS= read -r line; do
    echo "        ${line}"
  done <<< "${POM_BINDING_OFFENDER_LINES}"
fi
assert_eq "[binding] backend/pom.xml's Failsafe binding is complete and correctly scoped (membership, uniqueness, goals, failIfNoTests, classesDirectory, version absence, execution-level configuration, skip hatch, rerun knob) — decided entirely by parsing ${POM} with yq (D-08), not by line/regex matching" \
  "0" "${POM_BINDING_OFFENDERS}"
echo

# ── CI invocation + test-backend job contract (D-08 / D-05 / D-06 / WR-02 / WR-03 / IN-02..04) ──
echo "[ci] both workflows' test-backend job actually runs the bound command, correctly gated..."

for WF in "${CI_CLOUDRUN}" "${CI_RAILWAY}"; do
  # D-08 (84-10): every remaining structural rule about this workflow's test-backend job —
  # invocation, skip flags, the it profile, permissions, the D-05 reaper scoping, shell/pipefail,
  # the D-06 classifier's path/guard/order, and retry absence — is decided by PARSING ${WF} with
  # yq inside workflow_gate_offenders, never by line/regex matching against its text. This single
  # aggregate call replaces what used to be thirteen separate text-based assertions fed by the
  # awk-based extract_test_backend_job()/extract_named_step() region extractors (deleted in
  # 84-10) — see the function's own header comment for why each rule is scoped to a parsed
  # step/key rather than a text region.
  # WR-02 (84-REVIEW.md round 4): this branch used to increment FAIL_COUNT directly AND still fall
  # through into workflow_gate_offenders below, which — per its own contract (doc="${2:-}", re-parse
  # when empty) — re-parses the same already-failing ${WF}, fails again, and emits its own
  # `OFFENDER wf-parse-failed` / `SUMMARY offenders=1`, which the subsequent assert_eq then reports
  # as a SECOND failure for the identical root cause. Report only (no FAIL_COUNT bump here) and let
  # workflow_gate_offenders's wf-parse-failed offender, surfaced through the existing assert_eq
  # below, be the single source of truth for this failure mode.
  if ! WF_JSON="$(workflow_json "${WF}")"; then
    echo "  NOTE: [ci] ${WF} could not be parsed as YAML by yq at all — workflow_gate_offenders below reports the single wf-parse-failed offender for this"
    WF_JSON=""
  fi
  WF_GATE_OUT="$(workflow_gate_offenders "${WF}" "${WF_JSON}")"
  WF_GATE_OFFENDER_LINES="$(grep '^OFFENDER ' <<< "${WF_GATE_OUT}" || true)"
  WF_GATE_OFFENDERS="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${WF_GATE_OUT}")"
  if [ -n "${WF_GATE_OFFENDER_LINES}" ]; then
    while IFS= read -r line; do
      echo "        ${line}"
    done <<< "${WF_GATE_OFFENDER_LINES}"
  fi
  assert_eq "[ci] ${WF} test-backend's binding, skip-flag, profile, permissions, reaper-scope, shell/pipefail, classifier, and retry-absence rules all hold — decided entirely by parsing ${WF} with yq (D-08), not by line/regex matching" \
    "0" "${WF_GATE_OFFENDERS}"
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

# ── WR-04 fixture additions (84-12) ─────────────────────────────────────────────────────────
# FullyQualifiedDisabledFixtureIT: the exact shape the reviewer probed as `candidates=0
# offenders=0` on the pre-84-12 ledger — a real, legal quarantine that must NOT be invisible.
# No filed todo names this class, so it must be an offender.
cat > "${FIXTURE_SRC}/FullyQualifiedDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

@org.junit.jupiter.api.Disabled("flaky")
class FullyQualifiedDisabledFixtureIT {
}
FIXTURE

# ConditionalDisabledFixtureIT: a JUnit CONDITIONAL annotation, not a quarantine at all — OS-
# conditional execution, not @Disabled. Must not even be counted as a candidate.
cat > "${FIXTURE_SRC}/ConditionalDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.condition.DisabledOnOs;
import org.junit.jupiter.api.condition.OS;

@DisabledOnOs(OS.WINDOWS)
class ConditionalDisabledFixtureIT {
}
FIXTURE

# CommentedDisabledFixtureIT: an @Disabled mention inside a `//` comment, on an otherwise
# ENABLED class. Must not be counted as a candidate — the class is not quarantined at all.
cat > "${FIXTURE_SRC}/CommentedDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

// @Disabled -- we used to disable this, re-enabled after the fix landed
class CommentedDisabledFixtureIT {
}
FIXTURE

# ── WR-03 fixture addition (84-REVIEW.md round 4) ───────────────────────────────────────────
# SameLineDisabledFixtureIT: a legal JUnit 5 quarantine written as two annotations on one line —
# `@Disabled` is never the first token on its own line here, which is exactly the shape the
# pre-fix line-anchored DISABLE_SHAPE missed (candidates=0). No filed todo names this class, so
# it must also be an offender once seen.
cat > "${FIXTURE_SRC}/SameLineDisabledFixtureIT.java" <<'FIXTURE'
package com.futbold.fixture;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;

class SameLineDisabledFixtureIT {
  @Test @Disabled("flaky")
  void someTest() {
  }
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

# WR-04 (84-12): the fully-qualified spelling is a real, legal quarantine — it must be SEEN
# (candidates=1), and since no todo names it, it must be an offender.
CASE5_OUT="$(ledger_offenders "${FIXTURE_SRC}/FullyQualifiedDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE5_CANDIDATES="$(sed -n 's/^SUMMARY candidates=\([0-9]*\) offenders=.*/\1/p' <<< "${CASE5_OUT}")"
CASE5_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE5_OUT}")"
assert_eq "[its] D-03 ledger fixture — the fully-qualified @org.junit.jupiter.api.Disabled form is seen as a candidate (WR-04 — pre-fix this was candidates=0)" \
  "1" "${CASE5_CANDIDATES}"
assert_eq "[its] D-03 ledger fixture — the fully-qualified form with no filed todo is an offender" "1" "${CASE5_COUNT}"
assert_contains "[its] D-03 ledger fixture — fully-qualified offender line names FullyQualifiedDisabledFixtureIT" \
  "OFFENDER FullyQualifiedDisabledFixtureIT" "${CASE5_OUT}"

# WR-04: a conditional annotation (@DisabledOnOs) is NOT a quarantine — must not be a candidate.
CASE6_OUT="$(ledger_offenders "${FIXTURE_SRC}/ConditionalDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE6_CANDIDATES="$(sed -n 's/^SUMMARY candidates=\([0-9]*\) offenders=.*/\1/p' <<< "${CASE6_OUT}")"
assert_eq "[its] D-03 ledger fixture — @DisabledOnOs is a platform condition, not a quarantine (candidates=0)" \
  "0" "${CASE6_CANDIDATES}"

# WR-04: an @Disabled mention inside a `//` comment, on an otherwise enabled class — must not be
# a candidate; the class is not quarantined.
CASE7_OUT="$(ledger_offenders "${FIXTURE_SRC}/CommentedDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE7_CANDIDATES="$(sed -n 's/^SUMMARY candidates=\([0-9]*\) offenders=.*/\1/p' <<< "${CASE7_OUT}")"
assert_eq "[its] D-03 ledger fixture — a commented-out @Disabled on an enabled class is not a candidate" \
  "0" "${CASE7_CANDIDATES}"

# WR-03 (84-REVIEW.md round 4): a legal one-line `@Test @Disabled("...")` style must be SEEN
# (candidates=1, pre-fix this was candidates=0 — the exact gap this round closed), and since no
# todo names it, it must be an offender.
CASE8_OUT="$(ledger_offenders "${FIXTURE_SRC}/SameLineDisabledFixtureIT.java" "${FIXTURE_TODOS}")"
CASE8_CANDIDATES="$(sed -n 's/^SUMMARY candidates=\([0-9]*\) offenders=.*/\1/p' <<< "${CASE8_OUT}")"
CASE8_COUNT="$(sed -n 's/^SUMMARY candidates=.*offenders=\([0-9]*\)/\1/p' <<< "${CASE8_OUT}")"
assert_eq "[its] D-03 ledger fixture — a same-line '@Test @Disabled(\"...\")' style is seen as a candidate (WR-03 — pre-fix this was candidates=0)" \
  "1" "${CASE8_CANDIDATES}"
assert_eq "[its] D-03 ledger fixture — the same-line form with no filed todo is an offender" "1" "${CASE8_COUNT}"
assert_contains "[its] D-03 ledger fixture — same-line offender line names SameLineDisabledFixtureIT" \
  "OFFENDER SameLineDisabledFixtureIT" "${CASE8_OUT}"
echo

# ── 84-11 bypass/healthy spelling corpus (TEST-08's edge set, made an enumerated, executable
# regression lock) ────────────────────────────────────────────────────────────────────────────
# Each of the three previous rounds (84-02, 84-05..08, and the review that produced this plan)
# closed the ONE reproduced grep bypass and left an adjacent spelling open for the next round to
# find. This corpus is what changes that economics: a named list of spellings run against the
# SAME pom_binding_offenders()/workflow_gate_offenders() the live check above calls (never a copy
# of their logic, per the ledger_offenders precedent above) — closing an adjacent spelling is now
# one BYPASS_CORPUS array entry plus one apply_bypass_mutation() branch, not another round.
#
# The healthy corpus is the other half: the first review's OWN fix code went red on a correct
# pom, so "does not false-RED" needs proving as much as "does not false-GREEN" — a guard that reds
# on healthy input is its own outage.
#
# Emits exactly FOUR assertions below regardless of corpus size (two non-vacuity floors plus two
# accumulated all-ids-agree assertions) — this suite's own assertion-count-stability rule (see the
# file header), and required so this suite's own end-of-run self-check does not go red every time a
# spelling is added.
#
# Fixtures live under their own mktemp -d, chained onto the SAME EXIT trap as the D-03 ledger
# fixture directory above (a second `trap ... EXIT` would silently REPLACE the first, dropping
# that cleanup) — never inside the repository working tree, and the live pom/workflow files are
# read-only inputs to every mutation.
echo "[corpus] 84-11 bypass/healthy spelling regression lock — TEST-08's edge set as an enumerated, executable corpus over the shipped verdict functions..."

CORPUS_FIXTURE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/gsd-failsafe-corpus-XXXXXX")"
corpus_fixture_cleanup() { rm -rf "${CORPUS_FIXTURE_DIR}"; }
trap 'ledger_fixture_cleanup; corpus_fixture_cleanup' EXIT

# BYPASS_CORPUS — every id here MUST produce at least one offender from pom_binding_offenders()/
# workflow_gate_offenders(). Complete as of 84-16 Task 3: the pom-side closed-key-set and
# maven-property spellings from 84-16 Tasks 1-2, layered on 84-11's original nine mandatory
# spellings and every round since.
# Adding a NEW spelling means adding one entry here and one apply_bypass_mutation() branch above —
# this array's growth alone never changes the suite's assertion count (see the file header's
# assertion-count-stability rule).
BYPASS_CORPUS=(
  pom-relocate-bare
  pom-relocate-trailing-comment
  pom-relocate-multiline-comment
  pom-relocate-into-profile
  pom-second-declaration
  pom-exec-configuration-attributed
  pom-exec-configuration-bare
  pom-failIfNoTests-false
  pom-drop-verify-goal
  pom-version-above-artifactid
  pom-skip-hatch
  pom-rerun-knob
  pom-config-skip-knob
  pom-config-ignore-failures
  pom-skip-maven-property
  pom-plugin-inherited-key
  pom-config-argline-key
  wf-skipITs
  wf-maven-test-skip
  wf-or-true
  wf-semicolon-exit-0
  wf-drop-pipefail
  wf-ryuk-job-level
  wf-if-failure-relocated
  wf-maven-args-it-test
  wf-hand-rolled-retry
  wf-classifier-before-maven
  wf-drop-shell-bash
  wf-classifier-path-renamed
  wf-deploy-drops-test-backend
  wf-deploy-needs-emptied
  wf-new-ungated-job
  wf-job-continue-on-error
  wf-deploy-if-always
  wf-deploy-if-status-alternation
  wf-run-body-trailing-exit
  wf-run-body-set-plus-e
  wf-run-body-err-trap
  wf-pipefail-commented
  wf-classifier-path-superstring
  wf-classifier-guard-negated
  wf-env-extra-key
  wf-env-cascade-job-level
  wf-env-cascade-workflow-level
  wf-env-cascade-job-unrelated-key
  wf-container-map-form
  wf-container-string-form
  wf-env-injection
)

# HEALTHY_CORPUS — every id here MUST produce ZERO offenders. Complete as of 84-16 Task 3.
HEALTHY_CORPUS=(
  healthy-baseline
  healthy-pom-comment-odd-place
  healthy-pom-attribute-order
  healthy-pom-whitespace-reflow
  healthy-pom-unrelated-plugin
  healthy-pom-config-comment
  healthy-pom-config-reorder-reindent
  healthy-wf-yaml-comment
  healthy-wf-quote-style
  healthy-wf-extra-step
  healthy-wf-needs-reordered
  healthy-wf-nondeploy-if
  healthy-wf-retry-comment
  healthy-wf-env-reorder-requote
  healthy-wf-deploy-job-env
  healthy-wf-deploy-container
)

# bypass_subject / healthy_subject — dispatch each id to its parsed-document verdict function and
# source file. wf-* ids always mutate a copy of ${CI_RAILWAY}: workflow_gate_offenders() is
# path-parameterized and identical logic applies to both workflow files (proven live above), so
# any one concrete workflow file suffices to prove the parsed verdict against arbitrary input.
bypass_subject() {
  case "$1" in
    pom-*) echo pom ;;
    wf-*) echo wf ;;
    # WR-01 (84-REVIEW.md round 4): no default branch here meant a mistyped/misnamed corpus id
    # silently resolved to an empty subject, and the consuming loop's own case-statement then left
    # BSRC/BEXT holding whatever the PREVIOUS iteration set — mutating and testing the wrong file
    # under the new id's name instead of failing loudly. Fail loudly instead.
    *) echo "FATAL: bypass_subject — id '$1' matches neither pom-* nor wf-*" >&2; exit 2 ;;
  esac
}
healthy_subject() {
  case "$1" in
    # healthy-baseline gets its OWN subject value (84-14 / WR-03) rather than sharing "both" with
    # an exception clause in the loop below — a check with a named exception is one rename away
    # from having a silent one. It is routed through the same both-files verdict path as "both"
    # used to be; only the inert-mutation check treats it differently, because it is the ONE id
    # whose mutation is intentionally a byte-identical copy.
    healthy-baseline) echo baseline ;;
    healthy-pom-*) echo pom ;;
    healthy-wf-*) echo wf ;;
    # WR-01: same "fail loudly on a malformed corpus entry" discipline as bypass_subject() above.
    *) echo "FATAL: healthy_subject — id '$1' matches none of healthy-baseline, healthy-pom-*, healthy-wf-*" >&2; exit 2 ;;
  esac
}

# expected_offenders <corpus-id> — D-89-01/D-89-02: declares the EXACT set of offender codes each
# BYPASS_CORPUS id's mutation must produce, measured directly against the shipped
# pom_binding_offenders()/workflow_gate_offenders() verdict functions in a throwaway mktemp sandbox
# (never against a document, never predicted) — see 89-01-SUMMARY.md for the captured mapping and
# distinct-signature count. Third instance of the same FATAL-default case dispatch as
# bypass_subject()/healthy_subject() above: an id with no declared expected set aborts loudly
# instead of silently passing an at-least-one-offender check that tells a reader nothing about
# WHICH rule was supposed to fire.
#
# Multi-code ids echo one code per line, matching the OFFENDER-line shape the driver extracts from
# ${BOUT} — several rule codes are emitted from more than one call site (WF-REAPER-SCOPE,
# WF-ENV-CASCADE-CLOSED), so the driver's own normalisation (sort -u) is what makes emission order
# and repeat-count irrelevant to the comparison, not this function.
expected_offenders() {
  case "$1" in
    pom-relocate-bare)              echo "POM-MEMBERSHIP" ;;
    pom-relocate-trailing-comment)  echo "POM-MEMBERSHIP" ;;
    pom-relocate-multiline-comment) echo "POM-MEMBERSHIP" ;;
    pom-relocate-into-profile)      echo "POM-MEMBERSHIP" ;;
    pom-second-declaration)         echo "POM-DECL-UNIQUE" ;;
    pom-exec-configuration-attributed)
      echo "POM-EXEC-CONFIG"
      echo "POM-EXECUTION-KEYSET"
      echo "POM-SKIP-PROPERTY"
      ;;
    pom-exec-configuration-bare)
      echo "POM-EXEC-CONFIG"
      echo "POM-EXECUTION-KEYSET"
      echo "POM-SKIP-PROPERTY"
      ;;
    pom-failIfNoTests-false)        echo "POM-FAILIFNOTESTS" ;;
    pom-drop-verify-goal)           echo "POM-GOAL-VERIFY" ;;
    pom-version-above-artifactid)
      echo "POM-LOCAL-VERSION"
      echo "POM-PLUGIN-KEYSET"
      ;;
    pom-skip-hatch)
      echo "POM-CONFIG-KEYSET"
      echo "POM-SKIP-HATCH"
      ;;
    pom-rerun-knob)
      echo "POM-CONFIG-KEYSET"
      echo "POM-RERUN"
      ;;
    pom-config-skip-knob)
      echo "POM-CONFIG-KEYSET"
      echo "POM-SKIP-PROPERTY"
      ;;
    pom-config-ignore-failures)
      echo "POM-CONFIG-KEYSET"
      echo "POM-SKIP-PROPERTY"
      ;;
    pom-skip-maven-property)        echo "POM-SKIP-PROPERTY" ;;
    pom-plugin-inherited-key)       echo "POM-PLUGIN-KEYSET" ;;
    pom-config-argline-key)         echo "POM-CONFIG-KEYSET" ;;
    wf-skipITs)
      echo "WF-RUN-BODY"
      echo "WF-SKIP-FLAG"
      ;;
    wf-maven-test-skip)
      echo "WF-RUN-BODY"
      echo "WF-SKIP-FLAG"
      ;;
    wf-or-true)                     echo "WF-RUN-BODY" ;;
    wf-semicolon-exit-0)            echo "WF-RUN-BODY" ;;
    wf-drop-pipefail)               echo "WF-RUN-BODY" ;;
    wf-ryuk-job-level)
      echo "WF-ENV-CASCADE-CLOSED"
      echo "WF-ENV-CLOSED"
      echo "WF-REAPER-SCOPE"
      ;;
    wf-if-failure-relocated)        echo "WF-CLASSIFIER-GUARD" ;;
    wf-maven-args-it-test)          echo "WF-ENV-CLOSED" ;;
    wf-hand-rolled-retry)           echo "WF-RUN-BODY" ;;
    wf-classifier-before-maven)     echo "WF-CLASSIFIER-ORDER" ;;
    wf-drop-shell-bash)             echo "WF-SHELL" ;;
    wf-classifier-path-renamed)     echo "WF-CLASSIFIER-PATH" ;;
    wf-deploy-drops-test-backend)
      echo "WF-DEPLOY-NEEDS-BACKEND"
      echo "WF-DEPLOY-NEEDS-CLOSED"
      ;;
    wf-deploy-needs-emptied)
      echo "WF-DEPLOY-NEEDS-BACKEND"
      echo "WF-DEPLOY-NEEDS-CLOSED"
      ;;
    wf-new-ungated-job)             echo "WF-DEPLOY-NEEDS-CLOSED" ;;
    wf-job-continue-on-error)       echo "WF-GATING-CONTINUE-ON-ERROR" ;;
    wf-deploy-if-always)            echo "WF-DEPLOY-UNCONDITIONAL" ;;
    wf-deploy-if-status-alternation) echo "WF-DEPLOY-UNCONDITIONAL" ;;
    wf-run-body-trailing-exit)      echo "WF-RUN-BODY" ;;
    wf-run-body-set-plus-e)         echo "WF-RUN-BODY" ;;
    wf-run-body-err-trap)           echo "WF-RUN-BODY" ;;
    wf-pipefail-commented)          echo "WF-RUN-BODY" ;;
    wf-classifier-path-superstring) echo "WF-CLASSIFIER-PATH" ;;
    wf-classifier-guard-negated)    echo "WF-CLASSIFIER-GUARD" ;;
    wf-env-extra-key)               echo "WF-ENV-CLOSED" ;;
    wf-env-cascade-job-level)       echo "WF-ENV-CASCADE-CLOSED" ;;
    wf-env-cascade-workflow-level)  echo "WF-ENV-CASCADE-CLOSED" ;;
    wf-env-cascade-job-unrelated-key) echo "WF-ENV-CASCADE-CLOSED" ;;
    wf-container-map-form)          echo "WF-ENV-CASCADE-CLOSED" ;;
    wf-container-string-form)       echo "WF-ENV-CASCADE-CLOSED" ;;
    wf-env-injection)               echo "WF-ENV-INJECTION" ;;
    *) echo "FATAL: expected_offenders — id '$1' has no declared expected-offender set" >&2; exit 2 ;;
  esac
}

# Non-vacuity floors — the CURRENT SIZES of both corpora, not the plan's original stated minimums
# (84-14 / WR-09): the corpus is the designated extension point for every finding this phase has
# produced, so its size is the one number that should only go up, and raising a floor is part of
# adding an id rather than a separate housekeeping step.
BYPASS_NONVACUITY_FLOOR=48
HEALTHY_NONVACUITY_FLOOR=16

BYPASS_CORPUS_SIZE="${#BYPASS_CORPUS[@]}"
if [ "${BYPASS_CORPUS_SIZE}" -ge "${BYPASS_NONVACUITY_FLOOR}" ]; then
  echo "  PASS: [corpus] non-vacuity floor — BYPASS_CORPUS carries ${BYPASS_CORPUS_SIZE} id(s) (floor ${BYPASS_NONVACUITY_FLOOR})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [corpus] non-vacuity floor — BYPASS_CORPUS carries only ${BYPASS_CORPUS_SIZE} id(s), below the floor of ${BYPASS_NONVACUITY_FLOOR}"
  echo "        A corpus that silently emptied would certify nothing while printing PASS — the exact failure class this corpus exists to end."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

BYPASS_MISMATCHED=()
BYPASS_INERT=()
for BID in "${BYPASS_CORPUS[@]}"; do
  # WR-01 (84-REVIEW.md round 4): the subject is captured as its OWN simple command (not inlined
  # as `case "$(bypass_subject ...)" in`) so `set -e` actually catches a non-zero exit from
  # bypass_subject() — bash does not propagate errexit through a command substitution used as a
  # case/if word, only through a standalone assignment. A defensive `*)` below is belt-and-braces
  # in case that ever changes, so a malformed id can never silently reuse the previous BSRC/BEXT.
  BSUBJ="$(bypass_subject "${BID}")"
  case "${BSUBJ}" in
    pom) BSRC="${POM}"; BEXT="xml" ;;
    wf) BSRC="${CI_RAILWAY}"; BEXT="yml" ;;
    *) echo "FATAL: [corpus] BYPASS_CORPUS id '${BID}' resolved to unrecognized subject '${BSUBJ}'" >&2; exit 2 ;;
  esac
  BDST="${CORPUS_FIXTURE_DIR}/bypass-${BID}.${BEXT}"
  apply_bypass_mutation "${BID}" "${BSRC}" "${BDST}"
  # Inert-mutation detection (84-14 / WR-03): if the fixture is byte-identical to the source it
  # was derived from, the mutation did nothing — an anchor that no longer resolves. Reported here
  # as ITS OWN failure mode rather than folded into "mismatched": on the bypass side an inert
  # mutation already yields zero offenders and would otherwise be indistinguishable from a genuine
  # hole in the verdict function, sending a reader hunting for the wrong fault.
  if cmp -s "${BSRC}" "${BDST}"; then
    BYPASS_INERT+=("${BID}")
    continue
  fi
  if [ "${BEXT}" = "xml" ]; then
    BOUT="$(pom_binding_offenders "${BDST}")"
  else
    BOUT="$(workflow_gate_offenders "${BDST}")"
  fi
  # Exact-set comparison (D-89-01/D-89-03), replacing the old at-least-one-offender check: extract
  # every "OFFENDER <code>: ..." line's code from ${BOUT}, normalise BOTH the fired set and
  # expected_offenders()'s declared set identically (sort -u over newline-separated codes, joined
  # with a trailing comma so a single-element set and its comma-joined form compare the same way),
  # then compare as SCALARS. A positional or repeat-preserving compare would red a HEALTHY id:
  # several codes are emitted from more than one call site and emission order follows code
  # position, not declaration order — wf-ryuk-job-level really fires WF-REAPER-SCOPE,
  # WF-ENV-CLOSED, WF-REAPER-SCOPE, WF-ENV-CASCADE-CLOSED in that exact order, one code twice, not
  # sorted (measured 2026-09-02, 89-01-SUMMARY.md). sort -u makes both order and repeat-count
  # irrelevant to the comparison.
  BFIRED="$(sed -n 's/^OFFENDER \([A-Za-z0-9-]*\):.*/\1/p' <<< "${BOUT}" | sort -u | tr '\n' ',')"
  BDECLARED="$(expected_offenders "${BID}" | sort -u | tr '\n' ',')"
  if [ "${BFIRED}" != "${BDECLARED}" ]; then
    BYPASS_MISMATCHED+=("${BID} (declared: ${BDECLARED%,}; fired: ${BFIRED:-<none>})")
  fi
done
BYPASS_MISMATCHED_LIST="$(IFS=,; echo "${BYPASS_MISMATCHED[*]:-}")"
assert_eq "[corpus] every bypass spelling in BYPASS_CORPUS (${BYPASS_CORPUS_SIZE} ids) produces EXACTLY its expected_offenders() set from the shipped pom_binding_offenders()/workflow_gate_offenders() — not merely at-least-one, so a hole in the targeted rule and a rule that silently starts over-firing are both caught; a mismatched id (declared vs fired) would be named here: ${BYPASS_MISMATCHED_LIST:-none}" \
  "0" "${#BYPASS_MISMATCHED[@]}"
BYPASS_INERT_LIST="$(IFS=,; echo "${BYPASS_INERT[*]:-}")"
assert_eq "[corpus] no bypass mutation in BYPASS_CORPUS silently did nothing (fixture byte-identical to its source) — a moved anchor degrading to a no-op would otherwise be reported as a leaked id, sending a reader hunting for a hole in the verdict function when the real fault is the anchor; an inert id would be named here: ${BYPASS_INERT_LIST:-none}" \
  "0" "${#BYPASS_INERT[@]}"

HEALTHY_CORPUS_SIZE="${#HEALTHY_CORPUS[@]}"
if [ "${HEALTHY_CORPUS_SIZE}" -ge "${HEALTHY_NONVACUITY_FLOOR}" ]; then
  echo "  PASS: [corpus] non-vacuity floor — HEALTHY_CORPUS carries ${HEALTHY_CORPUS_SIZE} id(s) (floor ${HEALTHY_NONVACUITY_FLOOR})"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [corpus] non-vacuity floor — HEALTHY_CORPUS carries only ${HEALTHY_CORPUS_SIZE} id(s), below the floor of ${HEALTHY_NONVACUITY_FLOOR}"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

HEALTHY_REDDENED=()
HEALTHY_INERT=()
for HID in "${HEALTHY_CORPUS[@]}"; do
  # WR-01 (84-REVIEW.md round 4): captured as its own simple command, same reasoning as the
  # BYPASS_CORPUS loop above — this is what lets `set -e` actually catch a non-zero exit from
  # healthy_subject() instead of silently continuing with an empty subject.
  HSUBJ="$(healthy_subject "${HID}")"
  case "${HSUBJ}" in
    pom)
      HDST="${CORPUS_FIXTURE_DIR}/healthy-${HID}.xml"
      apply_healthy_mutation "${HID}" "${POM}" "${HDST}"
      if cmp -s "${POM}" "${HDST}"; then
        HEALTHY_INERT+=("${HID}")
        continue
      fi
      HOUT="$(pom_binding_offenders "${HDST}")"
      HCOUNT="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${HOUT}")"
      ;;
    wf)
      HDST="${CORPUS_FIXTURE_DIR}/healthy-${HID}.yml"
      apply_healthy_mutation "${HID}" "${CI_RAILWAY}" "${HDST}"
      if cmp -s "${CI_RAILWAY}" "${HDST}"; then
        HEALTHY_INERT+=("${HID}")
        continue
      fi
      HOUT="$(workflow_gate_offenders "${HDST}")"
      HCOUNT="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${HOUT}")"
      ;;
    baseline)
      # healthy-baseline is a DELIBERATE byte-identical copy — its whole claim is "an unmutated
      # tree is healthy" — so it is routed through the same both-files verdict path as any other
      # "both"-shaped id, but is the one id the inert check above is not applied to (its own
      # dedicated subject value is what lets that exception live in the dispatch table instead of
      # as a name check inside the inert comparison itself).
      HDST_POM="${CORPUS_FIXTURE_DIR}/healthy-${HID}-pom.xml"
      HDST_WF="${CORPUS_FIXTURE_DIR}/healthy-${HID}-wf.yml"
      apply_healthy_mutation "${HID}" "${POM}" "${HDST_POM}"
      apply_healthy_mutation "${HID}" "${CI_RAILWAY}" "${HDST_WF}"
      HOUT1="$(pom_binding_offenders "${HDST_POM}")"
      HOUT2="$(workflow_gate_offenders "${HDST_WF}")"
      HCOUNT1="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${HOUT1}")"
      HCOUNT2="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${HOUT2}")"
      HCOUNT=$((HCOUNT1 + HCOUNT2))
      ;;
    *) echo "FATAL: [corpus] HEALTHY_CORPUS id '${HID}' resolved to unrecognized subject '${HSUBJ}'" >&2; exit 2 ;;
  esac
  if ! [ "${HCOUNT:-0}" -eq 0 ] 2>/dev/null; then
    HEALTHY_REDDENED+=("${HID}")
  fi
done
HEALTHY_REDDENED_LIST="$(IFS=,; echo "${HEALTHY_REDDENED[*]:-}")"
assert_eq "[corpus] every healthy variant in HEALTHY_CORPUS (${HEALTHY_CORPUS_SIZE} ids) produces ZERO offenders — a guard that reds on healthy input is its own outage; a reddened id would be named here: ${HEALTHY_REDDENED_LIST:-none}" \
  "0" "${#HEALTHY_REDDENED[@]}"
HEALTHY_INERT_LIST="$(IFS=,; echo "${HEALTHY_INERT[*]:-}")"
assert_eq "[corpus] no healthy mutation in HEALTHY_CORPUS silently did nothing (fixture byte-identical to its source, healthy-baseline excepted by construction since its mutation IS a deliberate copy) — a healthy id whose anchor moved would otherwise degrade to the baseline and still count as a PASS; an inert id would be named here: ${HEALTHY_INERT_LIST:-none}" \
  "0" "${#HEALTHY_INERT[@]}"
echo

# No silent-skip escape hatch in any *IT.java class. disabledWithoutDocker turns a missing-Docker
# environment into SKIPPED tests rather than failures — a defensible local-developer convenience
# and a direct contradiction of TEST-08 on CI, where a skip is indistinguishable from a pass.
# The pom-side half of this rule is POM-SKIP-HATCH inside pom_binding_offenders above (D-08 —
# parsed, not grepped). *IT.java files are Java source, not one of D-08's two structured subjects
# (backend/pom.xml, the two workflow files), so a plain text search over them is still correct.
SKIP_HATCH=0
if [ -n "${IT_FILES}" ]; then
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    grep -qF 'disabledWithoutDocker' "$f" && SKIP_HATCH=$((SKIP_HATCH + 1))
  done <<< "${IT_FILES}"
fi
assert_eq "[its] no disabledWithoutDocker escape hatch in any *IT.java class (a skip must never read as a pass on CI)" \
  "0" "${SKIP_HATCH}"
echo


# D-05 (reaper scoping), D-06 (classifier path/guard/order, retry absence), WR-02, WR-03, IN-02,
# IN-03 and IN-04 are all asserted above, inside the [ci] workflow_gate_offenders aggregate — the
# awk-based extract_test_backend_job()/extract_named_step() region extractors that used to feed
# this section's thirteen separate text-based assertions are deleted in 84-10.

# The classifier subject must exist on disk, not merely be referenced by the workflows.
assert_file_exists "[test-backend] the classifier script referenced by both workflows exists on disk" \
  "scripts/ci-classify-backend-failure.sh"
# POM-RERUN (D-06's rerun-knob prohibition) is asserted above, inside the [binding]
# pom_binding_offenders aggregate — folded in during 84-10's parsed-document migration.
echo

# ── D-08 self-discipline (84-10, narrowed 84-17/D-09) ────────────────────────────────────────
# Encodes D-08 in CODE rather than in prose: counts invocations of a text-matching utility
# (grep/awk/sed) whose SUBJECT is the LITERAL braced variable ${POM}/${WF}/${CI_CLOUDRUN}/
# ${CI_RAILWAY} on the same line as the tool call, over a COMMENT-STRIPPED view of THIS SUITE's
# own source. Three consecutive rounds (84-02, 84-05..08, and the review that produced this plan)
# each patched the specific reproduced grep bypass and left an adjacent one open next round — see
# 84-CONTEXT.md's D-08 table.
#
# WHAT THIS ASSERTION ACTUALLY CHECKS, AND NO MORE (84-REVIEW-GAPS2.md WR-04): this rule is
# NAME-SHAPED, not property-shaped — it pattern-matches on the four specific variable spellings
# above appearing braced and double-quoted next to the tool name. It catches a VERBATIM
# reintroduction of the deleted line/regex extractors. It does NOT catch, and was measured live to
# miss, the same technique reached through a different spelling: an unquoted variable
# (`grep -qF 'x' ${POM}`), an unbraced variable (`grep -qF 'x' "$POM"`), a bare literal path
# (`grep -qF 'x' "backend/pom.xml"`), a local alias (`local p="${POM}"; grep -qF 'x' "$p"`), or a
# variable holding the file's contents rather than its path (`POM_TEXT="$(cat "${POM}")"; grep -qF
# 'x' <<< "${POM_TEXT}"`) — five of eight tested reintroduction spellings pass this assertion
# unnoticed. The durable guarantee against the CATEGORY is `BYPASS_CORPUS`/`HEALTHY_CORPUS` (the
# corpus below), which locks every spelling this suite has actually needed to defeat by calling
# the shipped verdict functions directly — not this assertion, which only ever catches the one
# literal shape it names. Restricting this rule to the verdict functions' own line ranges (so a
# broader pattern could safely ignore the legitimate call sites below) is explicitly out of scope
# for this round and is carried forward as a named residual (see 84-17-SUMMARY.md).
#
# LEGITIMATE text-matching call sites this rule does not, and must not, catch: `line_containing()`,
# `pom_failsafe_bounds()`, and `wf_step_bounds()` (all defined above) run grep/awk directly against
# the live pom/workflow files by design — they DERIVE bypass/healthy fixtures for the corpus, they
# never decide pom_binding_offenders()'/workflow_gate_offenders()'s VERDICT. They reach the files
# through generic parameter names ($1/$file/$src), never through the literal ${POM}/${WF}/
# ${CI_CLOUDRUN}/${CI_RAILWAY} spelling this rule pattern-matches on, which is why this assertion
# passes today without contradicting their existence.
#
# Comment-stripping is LOAD-BEARING for the identical reason the WF-SKIP-FLAG count needs it:
# this suite's own header comments and function docs legitimately discuss the awk-based region
# extractors this migration deleted and the technique it abandoned (by name, including the tool
# names and the ${POM}/${WF} variable names themselves) — an unfiltered count would make the
# assertion self-invalidating the moment someone documents the rule it enforces.
SELF_SRC="${BASH_SOURCE[0]}"
SELF_SRC_NO_COMMENTS="$(grep -vE '^[[:space:]]*#' "${SELF_SRC}")"

# Non-vacuity floor: the comment-stripped view must still be non-empty and recognisably THIS
# suite's own body. Without this, a comment-filter regression that ate everything (or a $0/
# BASH_SOURCE mishap reading the wrong file) would silently turn the count below into a vacuous
# pass rather than a real check.
if [ -n "${SELF_SRC_NO_COMMENTS}" ] && grep -qF 'pom_binding_offenders' <<< "${SELF_SRC_NO_COMMENTS}"; then
  echo "  PASS: [self] non-vacuity floor — the comment-stripped view of this suite's own source is non-empty and still contains pom_binding_offenders"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [self] non-vacuity floor — the comment-stripped view of this suite's own source is empty or missing pom_binding_offenders"
  echo "        A comment-filter regression could otherwise turn the D-08 self-discipline count"
  echo "        below into a silent no-op rather than a real check."
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

TEXT_MATCH_ON_STRUCTURED_SUBJECT="$(grep -cE -- '(^|[^A-Za-z0-9_])(grep|awk|sed)([^|]*)("\$\{POM\}"|"\$\{WF\}"|"\$\{CI_CLOUDRUN\}"|"\$\{CI_RAILWAY\}")' <<< "${SELF_SRC_NO_COMMENTS}" || true)"
assert_eq "[self] D-08: no text-matching utility (grep/awk/sed) reaches a VERDICT about backend/pom.xml or either workflow file by the literal, braced \${POM}/\${WF}/\${CI_CLOUDRUN}/\${CI_RAILWAY} spelling this rule checks — a NAME-SHAPED check that catches a verbatim reintroduction of the deleted line/regex extractors; it is not property-shaped and does not catch an aliased, unquoted, unbraced, or literal-path spelling (84-REVIEW-GAPS2.md WR-04) — the durable guarantee against the category is BYPASS_CORPUS/HEALTHY_CORPUS below, not this assertion" \
  "0" "${TEXT_MATCH_ON_STRUCTURED_SUBJECT}"
echo

print_results
verify_own_assertion_count "failsafe-binding.test.sh"
if [ "${FAIL_COUNT}" -gt 0 ] || [ "${SELF_CHECK_FAILED}" -ne 0 ]; then
  echo
  echo "The Failsafe binding is what makes the seven Testcontainers ITs gate a deploy."
  echo "A failure here means that gate is weakened or gone — see"
  echo ".planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md"
  exit 1
fi
echo "=== FAILSAFE-BINDING PASSED ==="
