# Phase 95: Failsafe Corpus Paydown - Pattern Map

**Mapped:** 2026-09-14
**Scope:** single-file bash refactor (`scripts/__tests__/failsafe-binding.test.sh`) + two docs
(`CLAUDE.md`, `scripts/__tests__/README.md`). No new files. This PATTERNS.md is intra-file/
cross-suite primitive extraction, not file-to-file analog mapping.

## File Classification

| File | Role | Data Flow | Treatment |
|---|---|---|---|
| `scripts/__tests__/failsafe-binding.test.sh` | test (bash guard) | batch/transform (static-analysis fixture generation + verdict comparison) | modified in place — collapse corpus machinery only |
| `CLAUDE.md` | config/docs | n/a | modified — D-14 re-derived figures |
| `scripts/__tests__/README.md` | docs | n/a | modified — D-14 assertion-count pin + primitive-name repoint if renamed |

---

## 1. In-file primitives the generic appliers compose from

All at `scripts/__tests__/failsafe-binding.test.sh` lines 934–1053 (current, pre-refactor).

### `line_containing()` — line 934
```bash
line_containing() { grep -F -- "$2" "$1" | head -1 || true; }
```
Signature: `line_containing <file> <needle>` → first literal-match line, or empty. No load-bearing
comment (bare one-liner).

### `indent_of()` — lines 936–939
```bash
# indent_of <line> — the line's own leading whitespace, for building a sibling element/line at
# matching indentation (indentation is cosmetic to both XML and YAML, but keeping fixtures
# readable during debugging is cheap).
indent_of() { sed -E 's/^([[:space:]]*).*/\1/' <<< "$1"; }
```
Signature: `indent_of <line>` → leading whitespace string. `indent_of` + `line_containing` together
are the whole of the D-04 `after-line` op — per CONTEXT.md this pair is the mechanical engine for
~17 of the 42 ids.

### `emit_range` / `emit_from` / `emit_without_range` — lines 941–948
```bash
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
```
Signatures: `emit_range <file> <start> <end>` → lines start..end; `emit_from <file> <start>` →
start..EOF; `emit_without_range <file> <start> <end>` → file minus [start,end]. Used by the bespoke
`pom-relocate-bare` mutation, not by the mechanical ops — but the generic table appliers can reuse
`emit_range`/`emit_from` for any block splice they need.

### `insert_before_pattern()` — lines 950–964
```bash
# insert_before_pattern <content> <pattern> <insert> — prints content with insert (which may
# itself be multi-line) placed immediately before the first line matching pattern (an awk
# extended regex). BSD awk (macOS's `-v`) rejects a raw embedded newline inside a -v assignment
# ("newline in string"); GNU awk tolerates it. Encoding newlines as a sentinel before crossing the
# -v boundary and splitting them back out inside the awk program is portable on both.
insert_before_pattern() {
  local content="$1" pattern="$2" insert="$3"
  local insert_enc
  insert_enc="${insert//$'\n'/@@NL@@}"
  awk -v pat="${pattern}" -v ins="${insert_enc}" '...' <<< "${content}"
}
```
Signature: `insert_before_pattern <content> <awk-pattern> <insert-text>` → content string with
insert spliced in before first pattern match. **Load-bearing comment**: BSD-vs-GNU awk `-v` newline
portability rationale — must survive. Used by the `insert-before-pattern` op (1 id:
`healthy-pom-unrelated-plugin`) and by bespoke `pom-relocate-bare`.

### `insert_after_line_number()` — lines 966–974
```bash
# insert_after_line_number <file> <dst> <lineno> <text> — writes file to dst with text inserted
# as new line(s) immediately after line number lineno.
insert_after_line_number() {
  local file="$1" dst="$2" lineno="$3" text="$4"
  { emit_range "${file}" 1 "${lineno}"; printf '%s\n' "${text}"; emit_from "${file}" $((lineno + 1)); } > "${dst}"
}
```
Signature: `insert_after_line_number <file> <dst> <lineno> <text>` → writes `dst`. Used directly by
`healthy-pom-comment-odd-place` and composable as the engine for `after-line` when the anchor's line
number (not its content) is known via `pom_failsafe_bounds`/`wf_step_bounds`.

### `literal_replace()` — lines 976–998 — **CONTEXT.md-flagged, must keep header verbatim**
```bash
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
  local src="$1" dst="$2"; shift 2; cp "${src}" "${dst}"
  while [ "$#" -ge 2 ]; do
    OLDSTR="$1" NEWSTR="$2" TARGET="${dst}" perl -e '...'
    shift 2
  done
}
```
Signature: `literal_replace <src> <dst> <old1> <new1> [<old2> <new2> ...]` → writes `dst`. Already
the shared primitive behind most branches (`replace-in-line`, `before-line`, `after-line` when
composed as a single-pair replace against a known anchor line). **The multi-second bash-glob
pathology paragraph is explicitly named in CONTEXT.md as must-survive** — do not trim it.

### `pom_failsafe_bounds()` — lines 1000–1014
```bash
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
  ...
  printf '%s %s\n' "${start_line}" "${end_line}"
}
```
Signature: `pom_failsafe_bounds <file>` → prints `"START END"` (stdout, one line). Named in
README/CLAUDE.md as one of "the text matching that survives in this suite at all" — **do not
rename** without repointing both docs in the same commit (D-14). Header comment carries
disambiguation rationale (first-occurrence-of-bare-`<plugin>` collision with
spring-boot-maven-plugin) — load-bearing, should survive.

### `wf_step_bounds()` — lines 1016–1035
```bash
# wf_step_bounds <file> <step-name> — prints "START END" line numbers (1-indexed, inclusive) of
# a step block within the test-backend job, located by a literal (index()-style, not regex)
# match of its `- name: <step-name>` line, bounded by the next `- name:` line or the next
# 2-space-indented job key (whichever comes first).
wf_step_bounds() {
  local file="$1" start_name="$2"
  awk -v start_name="${start_name}" '...' "${file}"
}
```
Signature: `wf_step_bounds <file> <step-name>` → prints `"START END"`. Same "surviving by-design
text-matcher" status as `pom_failsafe_bounds`; same rename-repoint constraint.

**Summary for the planner:** the mechanical ops' engine is fully assembled from primitives that
already exist — no new primitive category is needed. `after-line` = `line_containing` +
`indent_of` + `insert_after_line_number` (or `pom_failsafe_bounds`/`wf_step_bounds` when the anchor
is structural, not textual). `before-line` = `insert_before_pattern` (content form) or a
`line_containing` + splice. `replace-in-line` / multi-line `after-line`/`before-line` inserts can
all route through `literal_replace` given the anchor line as `old` and anchor+insert as `new`.

---

## 2. The four parallel id-keyed structures D-02 collapses

| Structure | Lines (current) | Shape |
|---|---|---|
| `BYPASS_CORPUS` (array) | 1801–1828 | 26 bare id strings, one per line |
| `HEALTHY_CORPUS` (array) | 1831–1848 | 16 bare id strings, one per line |
| `bypass_subject()` | 1854–1864 | `case "$1" in pom-*) echo pom ;; wf-*) echo wf ;; *) FATAL ;; esac` |
| `healthy_subject()` | 1865–1878 | `case "$1" in healthy-baseline) echo baseline ;; healthy-pom-*) echo pom ;; healthy-wf-*) echo wf ;; *) FATAL ;; esac` |
| `apply_bypass_mutation()` | 1061–1277 (223 lines) | `case "$1" in <26 mutation branches> *) FATAL ;; esac` |
| `apply_healthy_mutation()` | 1282–1442 (164 lines) | `case "$1" in <16 mutation branches> *) FATAL ;; esac` |
| `expected_offenders()` | 1893–1948 | `case "$1" in <26 declared-set branches, bypass-only> *) FATAL ;; esac` |

### FATAL default-branch shape (all three case-dispatch functions), verbatim from `bypass_subject`:
```bash
    # WR-01 (84-REVIEW.md round 4): no default branch here meant a mistyped/misnamed corpus id
    # silently resolved to an empty subject, and the consuming loop's own case-statement then left
    # BSRC/BEXT holding whatever the PREVIOUS iteration set — mutating and testing the wrong file
    # under the new id's name instead of failing loudly. Fail loudly instead.
    *) echo "FATAL: bypass_subject — id '$1' matches neither pom-* nor wf-*" >&2; exit 2 ;;
```
Same idiom, reworded, in `healthy_subject` (WR-01 cross-reference) and `expected_offenders`
(explicitly called "Third instance of the same FATAL-default case dispatch"). **WR-01 requires
exactly one fail-loudly path survive the D-02 collapse** — under a single table-lookup function,
this becomes ONE `*) FATAL` branch (id not found in the table) rather than three, which is a
strict simplification, not a loss of coverage, provided the single lookup covers subject AND
mutation AND (for bypass ids) expected-offenders in one failure.

### `expected_offenders()` provenance comment (must survive as prose above the table, D-02):
```bash
# expected_offenders <corpus-id> — D-89-01/D-89-02: declares the EXACT set of offender codes each
# BYPASS_CORPUS id's mutation must produce, measured directly against the shipped
# pom_binding_offenders()/workflow_gate_offenders() verdict functions in a throwaway mktemp sandbox
# (never against a document, never predicted) — see 89-01-SUMMARY.md for the captured mapping and
# distinct-signature count. ...
```
This is the exact paragraph D-02 requires to survive the collapse — "those sets were measured
against the shipped verdict functions, never predicted."

### Corpus array leading comment (lines ~1795–1800, immediately above `BYPASS_CORPUS=(`):
```
# declared set is not new coverage, it is the same test under a different name. A new id is
# warranted only for a NEW rule signature (a rule expected_offenders() has never declared) or an
# accident-class regression (a real production incident this corpus did not catch) — never for
# another spelling of a signature already present. The retired ids and the survivor chosen per
# group are recorded in 89-02-SUMMARY.md and git history, not here...
```
D-09-governing prose — belongs above the collapsed table too.

### Individual mechanical-branch example (for shape reference), `wf-container-map-form` bypass branch:
```bash
    wf-container-map-form)
      # 84-15: a map-form container on the test-backend job, carrying an env key that restricts
      # the integration-test set via container.env — a route neither env-closure part names.
      local old_line new_block
      old_line="$(line_containing "${src}" '  test-backend:')"
      new_block="$(printf '%s\n    container:\n      image: eclipse-temurin:21-jdk\n      env:\n        MAVEN_ARGS: "-Dit.test=SomeIT"' "${old_line}")"
      literal_replace "${src}" "${dst}" "${old_line}" "${new_block}"
      ;;
```
This is the `after-line` shape (anchor `line_containing`, multi-line payload, `literal_replace` as
the splice engine) — the target the D-04 table row for this id should reproduce exactly, with the
`84-15` provenance comment reattached per D-05 (one line above its row).

---

## 3. Existing table-driven / IFS-delimited-record idioms elsewhere in `scripts/`

**Two real analogs found**, both closer to "parse one delimited record per loop iteration" than to
a declarative table-of-many-fields, but they are the closest existing precedent for D-03's shape:

- **`scripts/ci-verify-backend-origin.sh:96`**
  ```bash
  while IFS=$'\t' read -r mapped_domain mapped_route; do
    [[ -z "${mapped_domain}" ]] && continue
    ...
  done <<< "${MAPPED_ROWS}"
  ```
  Tab-delimited two-field record, one record per line, read via `IFS=$'\t' read -r`. This is a
  runtime-produced record stream (from `gcloud ... --format`), not a static indexed array, but the
  split idiom (`IFS=<delim> read -r field1 field2 ... <<< "$line"`) is exactly the mechanism D-03's
  table reader needs, generalized to more fields.

- **`scripts/__tests__/archive-policy.test.sh:75`**
  ```bash
  while IFS=$'\t' read -r type path; do
    [[ -z "${path}" ]] && continue
    ...
  done <<< "${GIT_ENTRIES}"
  ```
  Same idiom, also runtime-produced (from `git ls-tree`), also two fields.

**No existing analog for a STATIC indexed bash array of `│`-delimited records read back with a
loop** (the exact shape CONTEXT.md's D-03 table row specifies, 6 fields, U+2502 delimiter). Every
`IFS=` usage found under `scripts/` splits either a single-space default (`IFS= read -r <one-var>`,
used for plain line-at-a-time iteration in `doc-links.test.sh`, `seed-demo.test.sh`,
`ci-wiring.test.sh`) or a runtime command's tab-separated output (the two above). **This is a new
idiom in this repo** — the planner should treat the two `IFS=$'\t' read -r`-over-a-command-output
sites as the nearest precedent for the *read* half (swap `$'\t'` for the literal `│` character and
source from `printf '%s\n' "${TABLE[@]}"` instead of a command substitution), but the "declare a
static array of pre-baked delimited-record strings, iterate with `for row in "${TABLE[@]}"`" shape
itself has no prior instance to copy.

---

## 4. Assertion-counting and cleanup-trap conventions (must not break)

### `verify_own_assertion_count` — `scripts/__tests__/_helpers.sh` lines 166–189 (excerpt)
```bash
# verify_own_assertion_count <suite-filename> [readme-path] — D-01/D-02 self-count
# check. Derived entirely from this run's live PASS_COUNT + FAIL_COUNT compared
# in-process against the README figure for <suite-filename> — no child process, no
# sentinel env var, no recursion guard. It never assigns PASS_COUNT/FAIL_COUNT: on
# drift it sets SELF_CHECK_FAILED=1, ...
verify_own_assertion_count() {
  local suite_filename="$1"
  local readme_path="${2:-${SCRIPT_DIR}/README.md}"
  local observed_total=$((PASS_COUNT + FAIL_COUNT))
  local readme_count
  readme_count="$(readme_assertion_count_for "${suite_filename}" "${readme_path}")" || true
  if [[ ! "${readme_count}" =~ ^[0-9]+$ ]]; then
    ...
    SELF_CHECK_FAILED=1
    return 0
  fi
  ...
}
```
Called at the tail of `failsafe-binding.test.sh` (line ~2130): `verify_own_assertion_count
"failsafe-binding.test.sh"`. It scrapes `**NN assertions.**` out of the suite's own README
subsection (`scripts/__tests__/README.md:381`, currently `**31 assertions.**`) and compares against
the live `PASS_COUNT + FAIL_COUNT` total accumulated by every `assert_eq`/`assert_contains`/
`assert_file_exists` call in the run. **The D-01–D-05 collapse must emit exactly the same number of
assertion calls as today** (D-10) — table-driven appliers must still call `assert_eq` once per
aggregate corpus check (already true: the two corpus loops each emit exactly 2 assertions
regardless of corpus size, per D-08's "6 assertions regardless of corpus size" rule) — not once per
row. If the total ever changes, `scripts/__tests__/README.md:381`'s `**31 assertions.**` moves in
the same commit (established idiom, commit `9e6ba56`).

### EXIT trap idiom — lines 1588 and 1788
```bash
trap ledger_fixture_cleanup EXIT           # line 1588 — D-03 ledger fixture harness (out of scope)
...
trap 'ledger_fixture_cleanup; corpus_fixture_cleanup' EXIT   # line 1788 — supersedes the above
```
Comment at 1780–1781:
```bash
# Fixtures live under their own mktemp -d, chained onto the SAME EXIT trap as the D-03 ledger
# fixture directory above (a second `trap ... EXIT` would silently REPLACE the first, dropping
```
**Single chained trap, additive only.** If the refactor introduces a third fixture root (e.g. a
scratch dir for D-12's before/after offender capture — though CONTEXT.md places that capture
outside the repo in the session scratchpad, not as a suite fixture), it must chain onto this same
`trap '...; new_cleanup' EXIT` line, never add a second `trap ... EXIT` statement.

---

## 5. bash 3.2 compatibility evidence (bounds D-03)

```
$ grep -rn "declare -A\|\${.*,,}\|\${.*\^\^}\|mapfile\|readarray" scripts/
(no matches)
```
**Confirmed: zero uses of `declare -A`, case-conversion parameter expansion (`${var,,}`/
`${var^^}`), `mapfile`, or `readarray` anywhere under `scripts/`.** No file in this tree uses any
bash-4+-only construct today. This corroborates CONTEXT.md's D-03 claim exactly — the repo's
existing bash idiom is already 3.2-safe throughout, so the D-03 indexed-array-of-delimited-records
design (never associative arrays) is consistent with, not a new constraint on top of, established
practice.

---

## Hard constraints (do not propose changes to these — restated for the planner)

- **D-07:** `pom_binding_offenders` (lines 235–443), `workflow_gate_offenders` (444–878),
  `ledger_offenders` (879–933) must end byte-identical. Not touched by this pattern map; not to be
  touched by the plan.
- **D-06:** D-03 ledger fixture harness (~1583–1760, 8 Java heredocs + 8 cases) is out of scope.
  `trap ledger_fixture_cleanup EXIT` at line 1588 belongs to this region — do not fold it into the
  corpus trap change beyond what's already true (it already chains via `trap
  'ledger_fixture_cleanup; corpus_fixture_cleanup' EXIT` at 1788, which is itself outside 1583–1760
  and therefore in scope only insofar as it must keep referencing `ledger_fixture_cleanup` by that
  exact name).

## No Analog Found

| Item | Reason |
|---|---|
| Static indexed array of `│`-delimited records, read via `IFS` at read time | No existing script under `scripts/` declares a table of pre-baked delimited-record strings and loops over them — this is genuinely new in this repo (see §3). The two nearest precedents (`ci-verify-backend-origin.sh:96`, `archive-policy.test.sh:75`) split runtime command output, not a static literal array. |

## Metadata

**Analog search scope:** `scripts/` and `scripts/__tests__/` (entire tree, `grep -rn`/`grep -rln`).
**Files scanned:** `failsafe-binding.test.sh`, `_helpers.sh`, `README.md`, `ci-verify-backend-origin.sh`, `doc-links.test.sh`, `seed-demo.test.sh`, `ci-wiring.test.sh`, `archive-policy.test.sh`, `confirm-target.test.sh`.
**Pattern extraction date:** 2026-09-14.
</content>
