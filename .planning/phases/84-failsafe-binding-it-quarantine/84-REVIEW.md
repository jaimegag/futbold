---
phase: 84-failsafe-binding-it-quarantine
reviewed: 2026-08-28T00:00:00Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - backend/pom.xml
  - CLAUDE.md
  - scripts/__tests__/ci-classify-backend-failure.test.sh
  - scripts/__tests__/ci-wiring.test.sh
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/__tests__/README.md
  - scripts/ci-classify-backend-failure.sh
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 84: Code Review Report (Round 4)

**Reviewed:** 2026-08-28
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

This is round 4 of an unusually well-hardened adversarial closure loop: `backend/pom.xml`'s
Failsafe binding, both CI workflow files, and the ~2200-line `failsafe-binding.test.sh` guard
suite were cross-checked line-by-line against every claim `CLAUDE.md` and
`scripts/__tests__/README.md` make about them. Every structural claim I spot-checked against the
live files held: the pom's Failsafe `<plugin>`/`<configuration>`/`<executions>` key sets exactly
match the guard's closed allow-sets (`POM-PLUGIN-KEYSET` et al.), both workflows' `test-backend`
maven step's `run:`/`env:` match `ALLOWED_RUN_BODY`/`WF-ENV-CLOSED` exactly, the `deploy` job's
`needs:` array is the full set of the other three jobs with no `if:` condition, neither workflow
verifies `perl` in its preflight (a documented, not accidental, gap), `BYPASS_CORPUS`/
`HEALTHY_CORPUS` sizes are 48/16 matching both the stated floors and the README's prose, and zero
`*IT.java` classes are `@Disabled` on the live tree. I did not find a way to reproduce a live
bypass of the deploy gate; the mutation corpus's `apply_bypass_mutation()` cases, the deploy
job-graph closure rules, and the classifier's pinned-whole-value checks all match what they claim
to enforce.

What I did find are three latent robustness/maintainability gaps in the guard suite itself — none
of which is exploitable against the *current* tree, but each of which weakens the suite's own
stated "fail loud, never silently pass" design principle for a *future* edit — plus one place
where a code comment's precision claim slightly outruns what the regex actually implements.

## Warnings

### WR-01: Corpus dispatch functions have no default case — a mistyped id silently reuses the previous iteration's source file instead of failing loudly

**File:** `scripts/__tests__/failsafe-binding.test.sh:1963-1980` (`bypass_subject()` /
`healthy_subject()`), consumed at `:2001-2005` and `:2045-2049`/`:2057-2060`

**Issue:** `bypass_subject()` and `healthy_subject()` are plain `case` statements with no `*)`
default branch:

```bash
bypass_subject() {
  case "$1" in
    pom-*) echo pom ;;
    wf-*) echo wf ;;
  esac
}
```

The corpus loop then does:

```bash
for BID in "${BYPASS_CORPUS[@]}"; do
  case "$(bypass_subject "${BID}")" in
    pom) BSRC="${POM}"; BEXT="xml" ;;
    wf) BSRC="${CI_RAILWAY}"; BEXT="yml" ;;
  esac
  BDST="${CORPUS_FIXTURE_DIR}/bypass-${BID}.${BEXT}"
  apply_bypass_mutation "${BID}" "${BSRC}" "${BDST}"
  ...
```

`BSRC`/`BEXT` are never reset per-iteration. If a future `BYPASS_CORPUS` entry is added without
the `pom-`/`wf-` prefix (a typo, or a deliberately different naming scheme), `bypass_subject`
returns an empty string, the inner `case` matches nothing, and `BSRC`/`BEXT` silently retain the
*previous* iteration's values — mutating and testing the wrong file under the new id's name,
rather than erroring. I reproduced this empirically in isolation:

```
id=pom-relocate-bare   subject=pom  -> BSRC=POM_FILE BEXT=xml
id=typo-no-prefix      subject=     -> BSRC=POM_FILE BEXT=xml   # silently reused prior BSRC/BEXT
id=wf-skipITs          subject=wf   -> BSRC=WF_FILE  BEXT=yml
```

This directly contradicts the design principle this entire suite is built on (stated repeatedly
in its own header comments): "a query that silently resolved to nothing cannot read as a passing
verdict." Here, a malformed corpus *entry itself* can silently resolve to the wrong subject file
instead of erroring — the one place in this file where the "never silently proceed on bad input"
discipline the suite enforces on the pom/workflow files isn't applied to its own extension point,
which the README explicitly calls out as "the designated extension point" for future closures.

Not exploitable today (all 64 current ids follow the naming convention correctly), and on the
very first loop iteration `set -u` would abort on the unbound `${BEXT}` — but any *later* addition
with a bad prefix degrades silently instead of failing loudly.

**Fix:**
```bash
bypass_subject() {
  case "$1" in
    pom-*) echo pom ;;
    wf-*) echo wf ;;
    *) echo "FATAL: bypass_subject — id '$1' matches neither pom-* nor wf-*" >&2; exit 2 ;;
  esac
}
```
Apply the same default branch to `healthy_subject()`.

### WR-02: A workflow YAML parse failure is reported as two separate FAIL entries for one root cause

**File:** `scripts/__tests__/failsafe-binding.test.sh:1629-1643`

**Issue:**
```bash
if ! WF_JSON="$(workflow_json "${WF}")"; then
  echo "  FAIL: [ci] ${WF} could not be parsed as YAML by yq at all"
  FAIL_COUNT=$((FAIL_COUNT + 1))
  WF_JSON=""
fi
WF_GATE_OUT="$(workflow_gate_offenders "${WF}" "${WF_JSON}")"
...
assert_eq "[ci] ${WF} ..." "0" "${WF_GATE_OFFENDERS}"
```

When `workflow_json` fails, the outer block increments `FAIL_COUNT` directly, then still calls
`workflow_gate_offenders "${WF}" ""` — which, per its own contract (`doc="${2:-}"`, `if [ -z
"${doc}" ]` re-parse), attempts to re-parse the same already-failing file, fails again, and emits
`OFFENDER wf-parse-failed` / `SUMMARY offenders=1`. The subsequent `assert_eq "0" "1"` fails a
*second* time for the identical root cause. This isn't a false-pass (the opposite direction of bug
this suite is designed to catch), but it doubles the reported failure count and could confuse a
reader trying to correlate `FAIL_COUNT` against the number of distinct problems on a genuinely
broken workflow file.

**Fix:** Either `continue` to the next `WF` after the outer parse-failure branch (skipping the
redundant `workflow_gate_offenders` call), or drop the outer `FAIL_COUNT` increment entirely and
let `workflow_gate_offenders`'s own `wf-parse-failed` offender (surfaced through the existing
`assert_eq`) be the single source of truth for this failure mode.

### WR-03: D-03 quarantine ledger's `DISABLE_SHAPE` regex misses a legal multi-annotation-per-line style

**File:** `scripts/__tests__/failsafe-binding.test.sh:828` (`DISABLE_SHAPE`), consumed at `:838`

**Issue:**
```bash
readonly DISABLE_SHAPE='^[[:space:]]*@(org\.junit\.jupiter\.api\.)?Disabled([[:space:]]*\(|[[:space:]]*$)'
```
and
```bash
disable_line="$(grep -m1 -E "${DISABLE_SHAPE}" "$f" || true)"
```

The anchor `^[[:space:]]*@` requires `@Disabled` (or its fully-qualified form) to be the *first*
non-whitespace token on its own line. This is exactly the fix WR-04 (84-12) applied to close the
fully-qualified-form gap and the false-positive on `@DisabledOnOs`/`//`-comment shapes — but it
introduces a narrower, still-open gap of the same *class*: a legal JUnit 5 quarantine written as
two annotations on one line, e.g.

```java
@Test @Disabled("flaky")
void someTest() { ... }
```

or the reverse order `@Disabled("flaky") @Test`, never matches `DISABLE_SHAPE`, so
`ledger_offenders()` counts it as `candidates=0` — invisible to the D-03 ledger exactly the way the
fully-qualified form was invisible before WR-04, and for the identical underlying reason (an
anchor keyed to line position rather than annotation-boundary position). All 12 current test files
happen to write `@Disabled` alone on its own line (verified: `grep -rn "@Disabled"
backend/src/test --include="*IT.java"` returns nothing on the live tree, so there is no live
instance either way), so this is not exploited today, but it is exactly the shape of gap this
phase spent four rounds specifically hunting for in this rule, and the existing fixture harness at
`:1716-1852` does not include a case for it — none of `BareDisabledFixtureIT`,
`FullyQualifiedDisabledFixtureIT`, `ConditionalDisabledFixtureIT`, or
`CommentedDisabledFixtureIT` covers an annotation sharing a line with another one.

**Fix:** Loosen the anchor from "first token on the line" to "annotation boundary" — e.g. require
the character immediately preceding `@(org\.junit\.jupiter\.api\.)?Disabled` to be start-of-line,
whitespace, or another annotation's closing content, rather than only start-of-line:
```bash
readonly DISABLE_SHAPE='(^|[[:space:]])@(org\.junit\.jupiter\.api\.)?Disabled([[:space:]]*\(|[[:space:]]*$|[[:space:]]+@)'
```
and add a fixture (`SameLineDisabledFixtureIT`, `@Test @Disabled("...")` on one line) to the
harness proving it's seen as a candidate, following the same pattern WR-04's fixtures already
establish.

## Info

### IN-01: `ASSERT_PATTERN`'s "stack-frame anchor" comment overstates what the regex actually enforces

**File:** `scripts/ci-classify-backend-failure.sh:88-107` (comment), `:107` (pattern)

**Issue:** The extensive comment block describes the `at com\.futbold\.` addition as "a
stack-FRAME anchor, not a class-name mention: a line that is literally an `at com.futbold...(`
frame." The actual pattern is `at com\.futbold\.` — an unanchored substring match with no
requirement for a leading tab/whitespace (the real shape of a Java stack-trace frame line,
`\tat com.futbold.Class.method(File.java:42)`) and no requirement for a trailing `(`. In practice
every genuine stack frame does contain the substring "at com.futbold." so the rule still fires
correctly for its intended cases, and the header comment is honest that this was verified only
against the one real captured infrastructure log (zero occurrences there) rather than proven as a
general property. But the comment's framing ("a stack-FRAME anchor") reads as a stronger structural
guarantee than the implementation ("a substring that happens to appear in stack frames") actually
provides — a future log line that mentions "at com.futbold." in prose (e.g., an assertion message
that embeds a class name preceded by the word "at" for unrelated reasons) would also match and tip
a MIXED/TEST-FAILURE verdict, which the comment's own wording would lead a reader to believe is
structurally impossible.

**Fix:** Either tighten the pattern to actually anchor on stack-frame syntax
(`^\s*at com\.futbold\.`, matched per-line since `grep -c` already operates line-by-line), or soften
the comment to state plainly that this is a substring heuristic validated against captured logs,
not a syntactic stack-frame parser — matching the honesty level the rest of this file's comments
already apply to `INFRA_PATTERN`.

---

_Reviewed: 2026-08-28_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
