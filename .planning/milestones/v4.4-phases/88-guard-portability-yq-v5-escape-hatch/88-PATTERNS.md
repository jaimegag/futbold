# Phase 88: Guard Portability — yq v5 Escape Hatch - Pattern Map

**Mapped:** 2026-09-01
**Files analyzed:** 7 (1 code, 6 doc/prose)
**Analogs found:** 7 / 7 (self-analogs — this is a small, surgical edit set; the closest "analog"
for the one code change is the sibling function in the same file)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/__tests__/failsafe-binding.test.sh` (`require_parser()`, lines 57–80) | test/guard preflight (bash function) | request-response (probe → pass/fail) | `require_perl()` in the same file, lines 92–100 | exact — same file, same role (hard preflight), same discipline |
| `CLAUDE.md` §82, §99, item 4 of "What this guard structurally cannot cover", calibration rule 3 pointer | config/doc (prose) | transform (text edit) | Same file's own prior style of hedged claims (item 4's neighbors, items 1–3) | exact — in-document precedent |
| `scripts/__tests__/README.md` (5 mentions, lines 185, 210, 335, 351, 399–410) | doc (prose, parsed by tooling) | transform | Same file's own prerequisite-doc conventions elsewhere (Prerequisites section, ~399) | exact |
| `.github/workflows/ci-cloudrun.yml` lines 80–84 (comment above "Verify psql, pg_dump and yq are on PATH") | config (CI workflow comment) | transform | `.github/workflows/ci-railway.yml` lines 80–84 (byte-near-identical twin step) | exact — the two workflows are maintained as matched pairs throughout this suite's history |
| `.github/workflows/ci-railway.yml` lines 80–84 | config (CI workflow comment) | transform | `.github/workflows/ci-cloudrun.yml` lines 80–84 | exact |
| `.planning/STATE.md` "Open Gaps Carried Forward" (line 53 entry) | doc (planning state) | transform | Other resolved-gap removals in STATE.md's own edit history | role-match |
| `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` § "Caution — price this separately and consider doing it FIRST" (lines 111–120) | doc (todo) | transform | N/A — single strike-through edit, no better analog needed | role-match |

## Pattern Assignments

### `scripts/__tests__/failsafe-binding.test.sh` — `require_parser()` (test/guard preflight)

**Analog:** `require_perl()`, same file, lines 92–100 — the sibling preflight function that is the
exact shape the edited `require_parser()` must preserve.

**`require_perl()` in full (lines 92–100)** — the model to match:
```bash
require_perl() {
  if ! command -v perl >/dev/null 2>&1; then
    echo "FATAL: perl is not on PATH." >&2
    echo "  The 84-11 bypass/healthy corpus harness below needs it for literal fixture mutation." >&2
    echo "  It is preinstalled on macOS and on ubuntu-latest; if this ever fails there, install" >&2
    echo "  it explicitly in a preceding CI step." >&2
    exit 1
  fi
}
```
Shape to preserve: hard `exit 1` on failure, multi-line actionable message written to `>&2` (never
stdout), no `CI` environment-variable branch, no skip/return-success path, called unconditionally
immediately after its own definition (`require_perl` is invoked bare on line 102, exactly as
`require_parser` is invoked bare on line 82).

**Current `require_parser()` in full (lines 57–80)** — the function this phase edits, quoted so the
planner can see exactly which of its two `grep` calls is replaced and which is untouched:
```bash
require_parser() {
  if ! command -v yq >/dev/null 2>&1; then
    echo "FATAL: yq (mikefarah v4) is not on PATH." >&2
    echo "  This suite reaches its verdict about backend/pom.xml and both workflow files by" >&2
    echo "  PARSING them with mikefarah yq v4 (D-08) — there is no fallback and no skip path." >&2
    echo "  Install it: brew install yq   (macOS)" >&2
    echo "  It is preinstalled on ubuntu-latest (actions/runner-images); if this step ever fails" >&2
    echo "  there, install it explicitly in a preceding CI step — never make this suite tolerate" >&2
    echo "  its absence." >&2
    exit 1
  fi

  local version_banner
  version_banner="$(yq --version 2>&1 || true)"
  if ! grep -qF 'github.com/mikefarah/yq' <<< "${version_banner}" \
     || ! grep -qE 'version v4\.' <<< "${version_banner}"; then
    echo "FATAL: the 'yq' on PATH is not mikefarah yq v4." >&2
    echo "  Got: ${version_banner}" >&2
    echo "  A different tool named 'yq' (e.g. the python kislyuk/yq wrapper) has incompatible" >&2
    echo "  expression semantics and would silently produce wrong verdicts (T-84-09-02)." >&2
    echo "  Install the correct one: brew install yq   (macOS) — preinstalled on ubuntu-latest." >&2
    exit 1
  fi
}
```
- **Untouched half (D-88-01):** the absence branch (`command -v yq`, lines 58–67) and the
  `grep -qF 'github.com/mikefarah/yq'` identity check (line 71) — do not edit either.
- **Replaced half (D-88-01/02):** `grep -qE 'version v4\.'` (line 72, the second operand of the
  `||` on lines 71–72) is what becomes a capability probe. The probe must still gate entry to the
  same `if` — i.e. any probe failure must fall into the same `FATAL` branch (lines 73–78) — or a
  new, equally fail-closed branch matching its message conventions (multi-line, `>&2`, names which
  probe failed, what it got vs. expected, and the recovery, per D-88-03).
- **Constructs the probe covers (D-88-02), each with its live line number in this same file** —
  these are the three the probe must exercise, and only these:
  - `yq -p=xml -o=json '.' "$1"` — `pom_json()`, line 161.
  - Plain `yq -o=json '.' "$1"` — `workflow_json()`, line 165.
  - `select(type == "!!map")` — three representative uses: line 226
    (`yq '[.. | select(type == "!!map") | select(has("artifactId")) | select(.artifactId == "maven-failsafe-plugin")] | length'`),
    line 249 (same shape, first-match variant), line 364
    (`yq -e '[.. | select(type == "!!map") | keys | .[] | select(. == "disabledWithoutDocker")] | length > 0'`).
  - `yq -e` exit-code semantics — three representative uses: line 309
    (`yq -e 'contains(["integration-test"])' <<< "${goals}"`), line 341
    (`yq -e 'has("version")' <<< "${fs_node}"`), line 356
    (`yq -e '.executions.execution | has("configuration")' <<< "${fs_node}"`).
  - Explicitly excluded per D-88-02: `keys`/`sort`/`join`/`flatten`/`contains` (e.g. lines 273, 281,
    289, 297, 305, 313) — these crash loudly on a semantics change, so the suite's own assertions
    already catch them; do not add them to the probe.

### `scripts/__tests__/_helpers.sh` — `verify_own_assertion_count` (constraint on any new assertion)

**No changes proposed to this file** — it is a hard constraint (D-88-17), not a target.

**Mechanism (lines ~166–200):**
```bash
verify_own_assertion_count() {
  local suite_filename="$1"
  local readme_path="${2:-${SCRIPT_DIR}/README.md}"
  local observed_total=$((PASS_COUNT + FAIL_COUNT))
  local readme_count
  readme_count="$(readme_assertion_count_for "${suite_filename}" "${readme_path}")" || true
  ...
  if [[ "${observed_total}" -eq "${readme_count}" ]]; then
    echo "  self-count OK: ${suite_filename} — ${observed_total} == README"
  else
    echo "  SELF-COUNT DRIFT: ${suite_filename} — observed ${observed_total}, README says ${readme_count}"
    SELF_CHECK_FAILED=1
  fi
  return 0
}
```
It compares the live `PASS_COUNT + FAIL_COUNT` this run accumulated against a figure scraped out of
`scripts/__tests__/README.md` under the `### \`failsafe-binding.test.sh\`` heading. That figure
currently reads **"33 assertions."** at README.md line 375 (bolded, inside the failsafe-binding
subsection that starts at line 191 and the "Round-4 residuals" paragraph above it). **The probe
being added in `require_parser()` is a preflight, not an `assert_*` call** (per D-88-17, the plan
must not add `assert_*` invocations for it) — so this figure should NOT need to move for this
phase's work. If any plan step does add an `assert_*` call anywhere in the file, the "33
assertions." text at README.md line 375 must be updated in the same change or the suite self-fails
its own drift check on every future run.

**`assert_eq` / `assert_contains` helpers** (`_helpers.sh` lines 29–71) — cite only if a plan adds
an assertion (discouraged per above). `assert_contains` (lines 60–71) uses a **here-string**, never
`echo "$haystack" | grep`:
```bash
assert_contains() {
  local label="$1" needle="$2" haystack="$3"
  if grep -qF -- "${needle}" <<< "${haystack}"; then
    ...
```
The file's own comment (lines 42–44) documents why: `echo | grep` is racy under `set -o pipefail`,
which every suite in this directory sets. Any new assertion in this suite must follow the same
here-string discipline.

### `CLAUDE.md` §82, §99, "What this guard structurally cannot cover" item 4, calibration rule 3

**Analog:** the document's own existing prose style for adjacent, still-true items in the same
list — items 1–3 stay untouched as the model for tone and structure; item 4 alone is removed.

- **§82** (`"It decides every backend/pom.xml and workflow verdict by PARSING with mikefarah yq v4, never..."`)
  and **§99** (`"Prerequisites are RED on absence, never skipped. yq v4 (brew install yq) decides..."`)
  both assert "v4" as the fixed target version — both need the wording widened to
  version-agnostic ("a capability-probed yq", or similar; exact wording is Claude's Discretion per
  CONTEXT.md).
- **Item 4** of "What this guard structurally cannot cover" (currently: `"yq v5 would break this
  suite everywhere. require_parser() hard-pins version v4. with no escape hatch..."`) must be
  **removed outright and the list renumbered** (D-88-13) — not rewritten in place. This is the
  claim this phase falsifies.
- **Calibration rule 3** (the 6,027-line ceiling paragraph) needs a one-line pointer noting the
  ceiling is knowingly exceeded by this phase's ~15-line probe and is superseded by Phase 89's
  per-file rule (D-88-11) — follow the existing footnote-style precedent already in that paragraph
  (the R-86-01-a exceedance sentence is the model: states the fact, the size, and the disposition
  in one sentence).

### `scripts/__tests__/README.md` — 5 mentions

**Analog:** the file's own Prerequisites section (~line 399) as the canonical phrasing to update
consistently across all 5 sites.

Sites to sweep, each currently reading "mikefarah yq v4" or "version v4.":
- Line 185: `"mikefarah \`yq\` v4 on \`PATH\`** (D-08): every structural verdict..."`
- Line 210: `"wrong-flavour \`yq\` is RED in every environment..."` (this one may not need a version
  number change — check whether "wrong-flavour" already reads version-agnostically; likely no edit
  needed here, verify against final wording).
- Line 335: `"...requires **perl** on \`PATH\`, alongside \`yq\`..."` — likely no version-specific
  wording to change; verify.
- Line 351: `"...the \`require_parser()\` hard \`yq\` major-version pin (WR-10)..."` — this
  characterization ("hard... major-version pin") becomes false once the probe ships; needs rewording
  to reflect the new capability-probe approach (or removal if the WR-10 residual gets closed as
  fixed rather than named).
- Lines 399–410 (Prerequisites section): `"**\`failsafe-binding.test.sh\` requires mikefarah \`yq\`
  v4 on \`PATH\`** (D-08, Phase 84 gap-closure round 3) — hard \`exit 1\` in every environment..."`
  — the "v4" needs to become version-agnostic language describing the capability probe instead.

### `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml` — comment only

**Analog:** each workflow is the other's twin — verify both edited identically.

**`ci-cloudrun.yml` lines 80–89** (byte-near-identical block also present at
`ci-railway.yml` lines 80–89):
```yaml
      # scripts/__tests__/failsafe-binding.test.sh below reaches its verdict about
      # backend/pom.xml and both workflow files by PARSING them with mikefarah yq v4 (D-08),
      # not by line/regex matching. yq is preinstalled on ubuntu-latest — if this step ever
      # fails here, install the parser explicitly in a preceding step; never make that suite
      # tolerate its absence.
      - name: Verify psql, pg_dump and yq are on PATH
        run: |
          psql --version
          pg_dump --version
          yq --version
```
**D-88-16 constraint: comment text only (lines 80–84's "mikefarah yq v4" wording).** The step name
(`Verify psql, pg_dump and yq are on PATH`), its `run:` body (three literal version-check commands),
and its position in the steps sequence are all load-bearing to `workflow_gate_offenders()` in
`failsafe-binding.test.sh` and must not change. Only the "with mikefarah yq v4" phrase in the
comment becomes version-agnostic; the comment's substance (PARSING not text-matching, preinstalled
on ubuntu-latest, install explicitly if missing) stays.

### `.planning/STATE.md` — "Open Gaps Carried Forward"

Line 53 currently reads: `"**\`yq\` v5 breaks the guard suite everywhere.** \`require_parser()\`
in..."` (the top entry in that list, per D-88-14). Delete this entry entirely once the phase ships;
do not leave a rewritten stub — same "remove, don't rewrite" discipline as CLAUDE.md item 4
(D-88-13).

### `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md`

**Section to strike:** `## Caution — price this separately and consider doing it FIRST` (lines
111–120):
```
`require_parser()` hard-pins `yq` `version v4.` with no escape hatch. A `brew upgrade` to v5, or a
GitHub runner-image refresh, turns this suite into `exit 1` in **every** environment — blocking
both deploy workflows before a single assertion runs. CLAUDE.md already records this as known and
unfixed.

That is a genuine accident-class risk (rule 1's own test: *could this happen by mistake, in a
hurry, or via a dependency bump?* — yes, all three), it is cheaper than everything above, and it is
worth more. Nothing else in this todo protects a deploy that a `brew upgrade` can take down.
```
Per D-88-15: strike this section only. The todo file itself stays `pending` (it also carries
TEST-16/17/18 and `resolves_phase: 89`) — do not move it to `completed/`.

## Shared Patterns

### Fail-closed preflight, no CI conditional, no skip branch
**Source:** `require_perl()`, `scripts/__tests__/failsafe-binding.test.sh:92–100` (also
`require_parser()`'s own absence branch, lines 58–67).
**Apply to:** the edited `require_parser()` probe logic — every failure path must `exit 1` with an
actionable `>&2` message; no `CI` env check anywhere in this file's preflight functions.

### Workflows maintained as matched pairs
**Source:** `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml`, both lines ~78–89 —
byte-near-identical `Verify psql, pg_dump and yq are on PATH` step and its preceding comment.
**Apply to:** any edit to one workflow's comment must be mirrored in the other, verified with a
diff of the two comment blocks after editing.

### README-pinned assertion counts
**Source:** `verify_own_assertion_count()` / `readme_assertion_count_for()`,
`scripts/__tests__/_helpers.sh:~156–200`; figure lives at `scripts/__tests__/README.md:375`
("**33 assertions.**" under the `### \`failsafe-binding.test.sh\`` heading, section starting
line 191).
**Apply to:** any new `assert_*` call added anywhere in `failsafe-binding.test.sh` — the README
figure must be updated in the same commit or the suite self-fails via `SELF_CHECK_FAILED=1`.

### "Remove, don't rewrite" for falsified claims
**Source:** D-88-13's own reasoning, precedented by how CLAUDE.md already treats resolved defects
elsewhere in the same doc (e.g. the retired `audit.cjs` patch section explicitly states "Do not
reapply it. Do not carry it forward" rather than leaving edited stub prose).
**Apply to:** CLAUDE.md item 4 removal + STATE.md gap-entry removal — delete outright, let history
live in `88-SUMMARY.md`/`MILESTONES.md`, never leave a rewritten stub in either.

## No Analog Found

None. Every file in scope has either an in-file sibling (`require_perl()` for `require_parser()`)
or a twin file (the other CI workflow) as a strong structural analog; the doc-only files follow
existing prose conventions in the same documents.

## Metadata

**Analog search scope:** `scripts/__tests__/failsafe-binding.test.sh`,
`scripts/__tests__/_helpers.sh`, `scripts/__tests__/README.md`,
`.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`, `CLAUDE.md`,
`.planning/STATE.md`, `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md`
**Files scanned:** 8 (all in required reading / CONTEXT.md scope; no broader codebase search
needed — CONTEXT.md D-88's own canonical_refs section already names every file and line range)
**Pattern extraction date:** 2026-09-01
</content>
