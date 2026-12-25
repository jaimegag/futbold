# Phase 151: Skip-Flag CI Check - Pattern Map

**Mapped:** 2026-12-20
**Files analyzed:** 7 (2 new, 5 modified)
**Analogs found:** 7 / 7 (all analog paths are git-tracked)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/ci-check-maven-config.sh` (new) | utility (CI gate script) | transform (read file, pattern match, exit code) | `scripts/ci-verify-backend-origin.sh` | role-match (same gate shape, no gcloud) |
| `scripts/__tests__/ci-check-maven-config.test.sh` (new, mode 755) | test | request-response (run subject against mktemp fixtures) | `scripts/__tests__/ci-verify-backend-origin.test.sh` | exact |
| `scripts/__tests__/README.md` (modify) | docs | n/a | `### ci-verify-backend-origin.test.sh` subsection, line 34 | exact |
| `.github/workflows/ci-cloudrun.yml` (modify) | config | n/a | its own `test-backend` classifier step (line 46-50) and `test-scripts` steps (line 128-129) | exact |
| `.github/workflows/ci-railway.yml` (modify) | config | n/a | same, lines 55-59 and 137-138 | exact |
| `CLAUDE.md` (modify) | docs | n/a | existing cannot-cover list (line ~162) | exact |
| `.planning/PROJECT.md` (modify) | docs | n/a | lines 93, 115, 1163 | exact |

## Pattern Assignments

### `scripts/ci-check-maven-config.sh` (utility, transform)

**Analog:** `scripts/ci-verify-backend-origin.sh` (tracked, mode 755)

**Header and strictness** (lines 1-23): shebang `#!/usr/bin/env bash`, `set -euo pipefail` exactly once, then a header comment block with a "Why this exists" paragraph, a "What this script deliberately does NOT do" paragraph, and an `Implements:` line.
```bash
#!/usr/bin/env bash
set -euo pipefail

# ci-verify-backend-origin.sh — fail-closed gate: aborts ...
#
# Why this exists (D-13): ...
# Implements: D-13
```
For this phase: cite D-01..D-06, IN-03, and that Maven 3.9 reads `.mvn/maven.config` as CLI args and `.mvn/jvm.config` as JVM options.

**Fail-closed rules from the analog** (its test asserts them statically, lines 261-272): no `|| true`, no `|| echo`, no `2>/dev/null` on the decision path. Write the script so the same static checks would pass. A missing file must be an explicit `[[ -f ]]` branch, not a suppressed error.

**Explicit exits** (lines 117-143): `exit 0` on pass with one summary line, `exit 1` on fail with a message.

**Match logic to implement (D-04, D-05, D-06).** No analog needs excerpting. Use the shape-based precedent in `failsafe-binding.test.sh` line 403-424 (POM-SKIP-PROPERTY: case-insensitive `skip` token plus `failIfNoSpecifiedTests`). D-04 adds `-Dtest=` and `-Dit.test=`. Sketch:
```bash
# default dir arg so the test can point at fixtures (Claude's discretion)
MVN_DIR="${1:-backend/.mvn}"
PATTERN='skip|failIfNoSpecifiedTests|-Dtest=|-Dit\.test='
for f in maven.config jvm.config; do
  p="${MVN_DIR}/${f}"
  [[ -f "${p}" ]] || continue          # absent file passes
  hits="$(grep -ioE -- "${PATTERN}" "${p}" || true)"   # grep exit 1 = no match; do not let set -e abort
  ...
done
```
Note the `|| true` on `grep` for no-match under `set -e`. If the test copies the analog's static check "no `|| true`", do not copy that check here, or write the grep as `if hits="$(grep ...)"; then`. Prefer the `if` form so no `|| true` is needed.

Print one line per offending file, `path: matched-text` (for example `backend/.mvn/maven.config: -DskipTests`). Print one line on pass listing which files were absent or clean.

**Path resolution.** The script gets its directory by argument, default `backend/.mvn`, relative to the repo root. That is why the workflow step needs `working-directory: ${{ github.workspace }}` (see below).

---

### `scripts/__tests__/ci-check-maven-config.test.sh` (test, mktemp fixtures)

**Analog:** `scripts/__tests__/ci-verify-backend-origin.test.sh` (tracked, mode 755; CI-wiring requires executable bit via the D-07(2) check in `ci-wiring.test.sh`)

**Prologue** (lines 1, 2, 34-38):
```bash
#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/ci-verify-backend-origin.sh"   # -> ci-check-maven-config.sh
source "${SCRIPT_DIR}/_helpers.sh"
```
Keep the header comment ("Why this suite exists", "What this suite deliberately does NOT verify", "Wired into the test-scripts job of both ...").

**Local helpers to copy verbatim** (lines 44-68): `assert_not_contains` and `assert_nonzero_exit`. `_helpers.sh` has no inverse of `assert_contains` and no non-zero-exit helper; each suite defines its own. Available shared helpers: `assert_eq`, `assert_contains` (here-string, no SIGPIPE race), `assert_file_exists`, `assert_exit_code`, `assert_grep`, `print_results`, `verify_own_assertion_count`.

**Existence assertion** (line 70):
```bash
assert_file_exists "[D-07] scripts/ci-check-maven-config.sh exists" "${SUBJECT}"
```

**Fixture and tmpdir pattern** (lines 156-157): `TMPDIR_ROOT="$(mktemp -d)"; trap 'rm -rf "${TMPDIR_ROOT}"' EXIT`. Build each fixture dir under `TMPDIR_ROOT` (never committed, never in the repo).

**Runner pattern** (lines 165-174), capturing combined output and exit code without tripping `set -e`:
```bash
run_gate() {
  GATE_OUT="$(bash "${SUBJECT}" "$1" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}
```
Cases (D-07): red `maven.config` with `-DskipTests` (assert nonzero, output contains the `maven.config` path and `-DskipTests`); red `jvm.config` with a skip flag (same, file `jvm.config`); green absent dir; green flag-free `maven.config` (`-T 1C`); green on committed repo state (`run_gate "${REPO_ROOT}/backend/.mvn"`). Add `-Dtest=` red only if it does not make a second suite or corpus (SC2 allows one test).

**Epilogue** (lines 274-284):
```bash
echo ""
echo "==================================================="
print_results
verify_own_assertion_count "ci-check-maven-config.test.sh"
echo ""
if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then exit 1; else exit 0; fi
```

**Gotcha: self-count.** `verify_own_assertion_count` (`_helpers.sh` line 173) compares `PASS_COUNT + FAIL_COUNT` to the `**N assertions.**` figure in a `### \`ci-check-maven-config.test.sh\`` subsection of `scripts/__tests__/README.md`. Without that subsection the suite goes red with SELF-COUNT DRIFT. Also `ci-wiring.test.sh` D-11 (line 245-265) requires the suite filename to appear in the README. So the README edit is mandatory.

**Red-check (D-07).** Run the suite before the script exists, or against a copy with the check removed, and record the output in the SUMMARY. Note the first assertion `assert_file_exists` goes red on a missing script, but cases that call `bash` on a missing subject also go nonzero for the wrong reason. For the red-check use a stub subject that exits 0 so the red cases bite on the right assertion.

---

### `scripts/__tests__/README.md` (docs)

**Analog:** the `### \`ci-verify-backend-origin.test.sh\`` subsection (line 34-54), with its `Run:` line at 54. Add an equivalent subsection for the new suite, containing `**N assertions.**` (N must equal the suite's final PASS+FAIL count) and a `Run: bash scripts/__tests__/ci-check-maven-config.test.sh` line. Also lines ~155, 493 and 503 mention the analog in cross-reference lists; add the new suite where the README lists all suites, if such a list exists.

---

### `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` (config)

Both workflows have identical job shapes. Line numbers: Cloud Run `test-backend` at 7, checkout 15, JDK 16; Railway at 16, 24, 25.

**test-backend defaults** (Cloud Run lines 11-15):
```yaml
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v5
      - name: Set up JDK 21
```

**Override pattern to copy** (classifier step, Cloud Run lines 46-50; Railway 55-59):
```yaml
      - name: Classify backend test failure (infrastructure vs assertion)
        if: failure() && steps.backend-tests.outcome == 'failure'
        shell: bash
        working-directory: ${{ github.workspace }}
        run: bash scripts/ci-classify-backend-failure.sh "${RUNNER_TEMP}/backend-tests.log"
```

**New step**, inserted between `actions/checkout@v5` and `Set up JDK 21`, identical text in both files:
```yaml
      - name: Check backend/.mvn for test-skipping flags
        shell: bash
        working-directory: ${{ github.workspace }}
        run: bash scripts/ci-check-maven-config.sh
```
No `if:`, no `continue-on-error` (WF-RETRY looks for these). Leave the maven step (`Run backend unit + Testcontainers ITs`) untouched (D-02).

**test-scripts step** (Cloud Run line 128-129; Railway 137-138), add next to it in both files. The step name must match across the two workflows (ci-wiring D-07 step-name parity, line 231):
```yaml
      - name: Run maven-config check tests
        run: bash scripts/__tests__/ci-check-maven-config.test.sh
```
`test-scripts` has no `working-directory: backend` default, so the path is repo-root relative.

**Rules the new step must not trip, from `failsafe-binding.test.sh`:**
- `ALLOWED_RUN_BODY` (lines 140-159) pins the maven step's run body to exactly `set -o pipefail` plus `./mvnw --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"`; the step is located by `MAVEN_STEP_NAME='Run backend unit + Testcontainers ITs'`. A new step with a different name is not scoped by it.
- `WF-SKIP-FLAG` (line 509-523) greps only the maven step's comment-stripped `run:` for `skipITs|skipTests|maven\.test\.skip|failIfNoSpecifiedTests|it\.test|surefire\.failIfNoSpecifiedTests`. The new step is outside that scope. D-04 deliberately broadens this pattern in the new script; do not edit WF-SKIP-FLAG.
- Run `bash scripts/__tests__/failsafe-binding.test.sh` and `bash scripts/__tests__/ci-wiring.test.sh` after the workflow edits (SC3, D-03). `ci-wiring.test.sh` D-07 (line 121-153) requires every `*.test.sh` on disk to be invoked by exactly `bash scripts/__tests__/<name>` in both workflows, as a set-equality; that is the both-workflows wiring obligation, so the test-scripts step in both files is required, or both its assertions go red.

If a comment pointer is added above the maven step (Claude's discretion), it is a comment-only edit; `WF-RUN-BODY` strips comments, but rerun the suite.

---

### `CLAUDE.md` (docs, D-10)

- Delete item 4 of "What this guard structurally cannot cover" (starts `4. **A \`maven.config\` file in \`backend/.mvn/\`**`, around line 162, continuing to the "(Phase 146 IN-03)" end of the item). Items 1-3 stay unchanged and numbering needs no change since 4 is last.
- Add one sentence to Testing & Verification naming `scripts/ci-check-maven-config.sh` and `scripts/__tests__/ci-check-maven-config.test.sh`, saying `test-backend` in both workflows fails on a skip-shaped flag in `backend/.mvn/maven.config` or `jvm.config`.
- Also check the intro sentence of the "cannot cover" list and any "four items" wording; grep `maven.config` in CLAUDE.md found only line 162 in the first pass, so no other mention needs changing.
- Run `bash scripts/__tests__/doc-links.test.sh` afterwards; backticked repo paths in the new sentence must resolve (the new script and test must exist by then).

### `.planning/PROJECT.md` (docs, D-11)

- Line 93 (Active bullet): "CI fails if `backend/.mvn/maven.config` carries a test-skipping flag (closes IN-03; ...". Sits in the milestone Active list.
- Line 115: "IN-03 (a skip flag in `backend/.mvn/maven.config`) is a named residual." Rewrite to read closed in Phase 151.
- Line 1163: `- [ ] CI fails on a test-skipping flag in \`backend/.mvn/maven.config\` (IN-03)`. Per D-11 this moves to Validated at phase close. Locate the Validated list's entry format first and mirror it.
- Do not touch historical records: `.planning/MILESTONES.md`, `.planning/milestones/v6.6-MILESTONE-AUDIT.md`, `146-REVIEW-DISPOSITION.md`. Other `IN-03` hits in PROJECT.md (lines 1210, 1458, 1537, 1782) are unrelated findings from other phases; leave them.

## Shared Patterns

### Fail-closed, loud gate scripts
**Source:** `scripts/ci-verify-backend-origin.sh` lines 1-23, 117-143
**Apply to:** the new script. `set -euo pipefail`, header with the reason, one explicit exit per outcome, no suppressed errors.

### Suite structure and assertion helpers
**Source:** `scripts/__tests__/_helpers.sh` (mode 644 by design, sourced only, never invoked as a CI step, `ci-wiring.test.sh` asserts this) and `ci-verify-backend-origin.test.sh`
**Apply to:** the new test. The README self-count obligation is the main trap.

### Both workflows identical
**Source:** `ci-cloudrun.yml` / `ci-railway.yml` `test-backend` and `test-scripts`
**Apply to:** every workflow edit. Same step name and `run:` text in both. D-08 proves the Railway copy at verification time by a one-off `yq` read, not by a committed guard.

## No Analog Found

None. The shape-based skip match has the `POM-SKIP-PROPERTY` precedent (`failsafe-binding.test.sh` lines 403-424) but it parses XML with `yq`; the new script greps plain text, so only the idea (match the shape, not spellings) carries over.

## Metadata

**Analog search scope:** `scripts/`, `scripts/__tests__/`, `.github/workflows/`, `CLAUDE.md`, `.planning/PROJECT.md`
**Files read:** ci-verify-backend-origin.sh, its test, `_helpers.sh` (parts), failsafe-binding.test.sh (targeted ranges), ci-wiring.test.sh (targeted ranges), both workflows (targeted ranges)
**Tracked-source check:** `git ls-files` confirmed `scripts/ci-verify-backend-origin.sh` and `scripts/__tests__/_helpers.sh`; the analog test sits in the same tracked directory
**Pattern extraction date:** 2026-12-20
