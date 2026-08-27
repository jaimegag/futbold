---
phase: 84-failsafe-binding-it-quarantine
reviewed: 2026-08-27T00:00:00Z
depth: standard
scope: second gap-closure review of a8057ad..HEAD (plans 84-09..84-13, the D-08 parser migration)
files_reviewed: 8
files_reviewed_list:
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/ci-classify-backend-failure.sh
  - scripts/__tests__/ci-classify-backend-failure.test.sh
  - backend/pom.xml
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
  - scripts/__tests__/README.md
findings:
  critical: 6
  warning: 10
  info: 2
  total: 18
status: issues_found
---

# Phase 84 gap closure round 2: Code Review Report (REVIEW-GAPS2)

**Reviewed:** 2026-08-27
**Depth:** standard (adversarial, with live mutation probes against the shipped verdict functions)
**Files Reviewed:** 8
**Status:** issues_found

## Summary

The D-08 parser migration is real work and it genuinely killed the *class* of defect it was
aimed at. Everything I probed on that axis held: `pom_anchor_ok` and the workflow steps-length
anchor gate **every** path (a truncated pom, an empty pom, unparseable XML, a truncated workflow,
unparseable YAML and an empty workflow all produce a named offender, never a vacuous
`offenders=0`); `yq` stderr never reaches a captured verdict (both `pom_json`/`workflow_json`
emit pure JSON on stdout and every verdict is captured with `$( )`, which takes stdout only); and
every one of the 10 `POM-*` / 11 `WF-*` offender codes I could construct an input for **does**
fire — including the five that no corpus id exercises (`POM-GOAL-IT`, `POM-CLASSESDIR`,
`WF-PROFILE`, `WF-PERMISSIONS`, `wf-maven-step-missing`). The consolidation from 50 assertions to
19 did **not** silently delete a fact. The corpus is a real lock, not theatre: it calls the
shipped `pom_binding_offenders()`/`workflow_gate_offenders()`, not copies.

The blind spot did not disappear, though. It moved — again, and in exactly the shape the brief
predicted. Three of the four bypasses the corpus locks (`wf-or-true`, `wf-semicolon-exit-0`,
`pom-relocate-*`) are locked *as spellings*, and their functionally identical neighbours walk
straight through. I found **six inputs that un-gate or un-guard the deploy while
`failsafe-binding.test.sh` reports `Results: 28 passed, 0 failed`**, all reproduced against the
shipped functions:

| probe | edit | shipped verdict |
|---|---|---|
| `<skipITs>true</skipITs>` in the Failsafe plugin `<configuration>` | 1 line | `offenders=0` |
| `<testFailureIgnore>true</testFailureIgnore>` | 1 line | `offenders=0` |
| `set +e` + trailing `exit 0` in the maven step's `run:` | 2 lines | `offenders=0` |
| `trap 'exit 0' ERR` in the maven step's `run:` | 1 line | `offenders=0` |
| job-level `continue-on-error: true` | 1 line | `offenders=0` |
| `test-backend` removed from `deploy.needs` | 1 token | `28 passed, 0 failed` **and** ci-wiring `52 passed, 0 failed` |

The last one is the most serious: the suite's own header claims it proves the binding is "still
present, still complete, and **still reachable from CI**", and nothing in this repository — not
`failsafe-binding.test.sh`, not `ci-wiring.test.sh` (which checks `needs` for `test-scripts` only)
— asserts that the deploy job depends on `test-backend` at all. I proved this with a live
mutation of `.github/workflows/ci-railway.yml` and reverted it; the tree is clean.

Two further structural problems: three of the eight `HEALTHY_CORPUS` ids degrade to a
byte-identical copy of the baseline (and are still counted PASS) if their text anchor ever moves,
and the `[self]` D-08 rule catches exactly one spelling out of eight I tested — while its own
assertion label makes a claim about the suite that is already false today.

Structural findings block: none provided.

## Critical Issues

### CR-01: A one-line `<skipITs>` (or `<skipTests>` / `<skip>`) in the Failsafe `<configuration>` un-gates all seven ITs and the guard reports clean

**File:** `scripts/__tests__/failsafe-binding.test.sh:176-287` (`pom_binding_offenders`), against `backend/pom.xml:195-204`

**Issue:** `pom_binding_offenders` reads exactly two keys out of the Failsafe plugin's
`<configuration>` — `failIfNoTests` (POM-FAILIFNOTESTS) and `classesDirectory` (POM-CLASSESDIR).
It never checks for a *skip* knob in that same node. Reproduced against the shipped function:

```
$ # backend/pom.xml with `<skipITs>true</skipITs>` added inside the Failsafe <configuration>
$ pom_binding_offenders pomG.xml
SUMMARY offenders=0
$ # same, with `<skip>true</skip>`
$ pom_binding_offenders pomJ.xml
SUMMARY offenders=0
```

This is the pom-side twin of a rule the suite already enforces on the workflow side. `WF-SKIP-FLAG`
bans `skipITs|skipTests|maven.test.skip|failIfNoSpecifiedTests|it.test` in the maven step's `run:`
scalar and its `env` block precisely because — in this repo's own words, in
`.github/workflows/ci-railway.yml:31-34` — "any one of them makes Failsafe report skipped tests and
BUILD SUCCESS while `failIfNoTests` never fires, silently un-gating all seven ITs". The identical
parameter set is settable from `<configuration>`, where the guard is blind. `failIfNoTests=true` is
no protection: it is not consulted on a skipped execution, which is the whole reason the workflow
side needed its own rule.

**Fix:** add a whole-document forbidden-configuration-key rule alongside `POM-SKIP-HATCH` (which
already has exactly the right shape), and add corpus ids for each spelling:

```bash
  # POM-SKIP-KNOB: any Failsafe/Surefire skip parameter, anywhere in the parsed document.
  local skip_keys
  skip_keys="$(yq '[.. | select(type == "!!map") | keys | .[]
                   | select(. == "skipITs" or . == "skipTests" or . == "skip"
                         or . == "skipAfterFailureCount" or . == "failIfNoSpecifiedTests")] | length' <<< "${doc}")"
  if [ "${skip_keys}" != "0" ]; then
    echo "OFFENDER POM-SKIP-KNOB: a Failsafe/Surefire skip parameter is configured in the parsed document — it makes verify report BUILD SUCCESS over zero executed ITs, and failIfNoTests never fires on a skipped execution"
    offenders=$((offenders + 1))
  fi
```

then `BYPASS_CORPUS += pom-skipITs-config pom-skipTests-config pom-skip-config`, each an
`apply_bypass_mutation` branch inserting one line after `<failIfNoTests>true</failIfNoTests>`.

---

### CR-02: `<testFailureIgnore>true</testFailureIgnore>` makes a failing IT green, and the guard reports clean

**File:** `scripts/__tests__/failsafe-binding.test.sh:244-254`, against `backend/pom.xml:195-204`

**Issue:** Same node, same blind spot, different consequence. Reproduced:

```
$ # backend/pom.xml with `<testFailureIgnore>true</testFailureIgnore>` in the Failsafe <configuration>
$ pom_binding_offenders pomH.xml
SUMMARY offenders=0
```

`POM-GOAL-VERIFY`'s own offender text says binding `integration-test` without `verify`
"RUNS the ITs but never fails the build; binding only the first recreates the original defect in a
new costume". `testFailureIgnore` produces that exact outcome with both goals bound — the ITs run,
report failures, and `verify` still exits 0. The guard proves the goal is bound and then never
checks that the goal can still fail.

**Fix:** fold into the CR-01 rule as a separate offender so the diagnosis stays specific:

```bash
  if [ "$(yq '[.. | select(type == "!!map") | keys | .[] | select(. == "testFailureIgnore")] | length' <<< "${doc}")" != "0" ]; then
    echo "OFFENDER POM-FAILURE-IGNORE: testFailureIgnore is configured in the parsed document — the ITs run, report failures, and verify still exits 0 (POM-GOAL-VERIFY's outcome reached with both goals bound)"
    offenders=$((offenders + 1))
  fi
```

Add `pom-testFailureIgnore` to `BYPASS_CORPUS`.

---

### CR-03: The `run:` scalar can launder the exit code on any line except the one pinned — `wf-or-true` / `wf-semicolon-exit-0` are locked as spellings, not as a property

**File:** `scripts/__tests__/failsafe-binding.test.sh:351-363` (`WF-INVOCATION`)

**Issue:** `WF-INVOCATION` requires that *some* trimmed line in the maven step's `run:` scalar
equals `${VERIFY_LINE}` exactly. It says nothing about the other lines. The corpus's two locked
bypasses (`wf-or-true`, `wf-semicolon-exit-0`) both mutate *that* line, so both are caught — and
both have neighbours on adjacent lines that are not:

```
$ # run: |  set -o pipefail / set +e / mvn ... | tee ... / exit 0
$ workflow_gate_offenders bypassD.yml
SUMMARY offenders=0

$ # run: |  set -o pipefail / trap 'exit 0' ERR / mvn ... | tee ...
$ workflow_gate_offenders bypassE.yml
SUMMARY offenders=0
```

Both are live un-gates. GitHub runs `shell: bash` steps as `bash --noprofile --norc -eo pipefail
{0}`; `set +e` disables the abort and the trailing `exit 0` sets the step's status, and
`trap 'exit 0' ERR` converts the errexit abort into a success. In both cases a failed
`mvn verify` yields a green `test-backend` and a deploy. This is CR-03 of the previous review
(`|| true`) in a new costume — the review the phase was closing.

**Fix:** stop enumerating what may not appear and instead constrain what may. Require the
comment-stripped, blank-stripped `run:` scalar to be exactly the allowed two-line program:

```bash
    local run_body
    run_body="$(grep -vE '^[[:space:]]*#' <<< "${run_scalar}" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' | grep -v '^$')"
    if [ "${run_body}" != "$(printf 'set -o pipefail\n%s' "${VERIFY_LINE}")" ]; then
      echo "OFFENDER WF-RUN-BODY: ${wf_path} maven step's run: scalar is not exactly [set -o pipefail; <pinned verify line>] once comments and blanks are removed — any extra statement can launder the step's exit code (set +e / exit 0 / trap ... ERR)"
      offenders=$((offenders + 1))
    fi
```

That subsumes `WF-INVOCATION`, `WF-PIPEFAIL` (CR-06) and both existing corpus ids as a property
rather than a spelling list. Add `wf-set-plus-e-exit-0` and `wf-trap-err-exit-0` to
`BYPASS_CORPUS` as the regression proof.

---

### CR-04: Job-level `continue-on-error: true` un-gates the deploy; `WF-RETRY` only scans the steps sequence

**File:** `scripts/__tests__/failsafe-binding.test.sh:480-486`

**Issue:** `continue_on_error_count` is computed over `steps_json`
(`.jobs."test-backend".steps`), so it can only ever see a *step*-level `continue-on-error`. The
job-level key is a sibling of `steps`, not a member of it:

```
$ # jobs.test-backend.continue-on-error: true
$ workflow_gate_offenders bypassF.yml
SUMMARY offenders=0
```

A job with `continue-on-error: true` still reports failure but does not block jobs that `needs:`
it — the deploy runs over a red backend test job. That is precisely the property `WF-RETRY` exists
to protect ("a retry would mask a real regression"), reached by a shorter route.

**Fix:**

```bash
  if yq -e '.jobs."test-backend" | has("continue-on-error")' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER WF-CONTINUE-ON-ERROR: ${wf_path} test-backend declares a JOB-level continue-on-error — a failing job stops blocking its dependents, un-gating the deploy without any step ever changing"
    offenders=$((offenders + 1))
  fi
```

Add `wf-job-continue-on-error` to `BYPASS_CORPUS`.

---

### CR-05: Nothing in this repository asserts that the deploy job depends on `test-backend`

**Files:** `scripts/__tests__/failsafe-binding.test.sh` (whole suite), `scripts/__tests__/ci-wiring.test.sh:72-81`, `.github/workflows/ci-railway.yml:117`, `.github/workflows/ci-cloudrun.yml`

**Issue:** `failsafe-binding.test.sh:4-6` states its purpose as proving the binding "is still
present, still complete, and **still reachable from CI**". Reachability terminates at
`jobs.test-backend`; the link that makes `test-backend` gate anything — `deploy`'s `needs:` array
— is never asserted. `ci-wiring.test.sh` asserts `needs:[^]]*test-scripts` for both workflows
(lines 72-73, 80-81) and nothing equivalent for `test-backend` or `test-frontend`.

Proven by live mutation and reverted:

```
$ sed -i '' 's/needs: \[test-backend, test-frontend, test-scripts\]/needs: [test-frontend, test-scripts]/' .github/workflows/ci-railway.yml
$ bash scripts/__tests__/failsafe-binding.test.sh   →  Results: 28 passed, 0 failed
$ bash scripts/__tests__/ci-wiring.test.sh          →  Results: 52 passed, 0 failed
$ git checkout -- .github/workflows/ci-railway.yml
```

A one-token edit removes the seven ITs from the deploy gate entirely, and the 28-assertion suite
whose stated job is to prevent that stays green. Every other finding in this review is downstream
of a gate that this finding shows is not asserted to exist.

**Fix:** add a job-level rule to `workflow_gate_offenders` (it already holds the whole parsed
document, so this needs no new plumbing) and cover it in the corpus:

```bash
  # WF-DEPLOY-NEEDS: the deploy job must actually depend on test-backend, or none of the
  # step-scoped rules above gate anything.
  if ! yq -e '[.jobs.deploy.needs] | flatten | any_c(. == "test-backend")' <<< "${doc}" >/dev/null 2>&1; then
    echo "OFFENDER WF-DEPLOY-NEEDS: ${wf_path}'s deploy job does not list test-backend in needs: — the binding can be perfect and still gate nothing"
    offenders=$((offenders + 1))
  fi
```

Add `wf-deploy-drops-test-backend` to `BYPASS_CORPUS`. (Consider adding `test-frontend` and
`test-scripts` to the same rule so `ci-wiring.test.sh`'s partial `test-scripts` check stops being
the only coverage of that array.)

---

### CR-06: `WF-PIPEFAIL` is satisfied by a comment — the real `set -o pipefail` can be deleted and the guard reports clean

**File:** `scripts/__tests__/failsafe-binding.test.sh:398-401`

**Issue:** `WF-PIPEFAIL` runs `grep -qF 'set -o pipefail' <<< "${run_scalar}"` against the **raw**
scalar. `WF-SKIP-FLAG` twelve lines above uses `${run_no_comments}` and its comment (lines 368-370)
explicitly calls comment-stripping "LOAD-BEARING … an unfiltered count would make the assertion
self-invalidating". That reasoning was not carried to `WF-PIPEFAIL`:

```
$ # `set -o pipefail` replaced with `# set -o pipefail  (removed, see ticket)`
$ workflow_gate_offenders bypassN.yml
SUMMARY offenders=0
```

The corpus id `wf-drop-pipefail` deletes the line outright, so it is caught, and the green corpus
result reads as proof of a property that a one-character edit removes.

**Honest severity note:** this is not independently exploitable today, because `shell: bash`
already implies `-eo pipefail` and `WF-SHELL` does catch removal of `shell: bash`. It is filed
Critical because the guard *certifies a property the file does not have* — the exact defect class
this phase exists to close — and because its own offender text asserts a safety-critical
consequence ("a FAILED BUILD DEPLOYS") for a check that a comment satisfies.

**Fix:** subsumed by CR-03's `WF-RUN-BODY` rule. If kept separate, at minimum use
`${run_no_comments}` and anchor to a whole trimmed line, and add `wf-pipefail-commented-out` to
`BYPASS_CORPUS`.

## Warnings

### WR-01: `WF-CLASSIFIER-PATH` is satisfied by a superstring or by a mere mention of the path

**File:** `scripts/__tests__/failsafe-binding.test.sh:450-454`

**Issue:** `grep -qF 'scripts/ci-classify-backend-failure.sh' <<< "${cls_run}"` is an unanchored
substring test on the classifier step's `run:` scalar. Both of these pass:

```
$ # run: bash scripts/ci-classify-backend-failure.sh.disabled "${RUNNER_TEMP}/backend-tests.log"
$ workflow_gate_offenders bypassK.yml   →  SUMMARY offenders=0
$ # run: echo skipping scripts/ci-classify-backend-failure.sh "${RUNNER_TEMP}/backend-tests.log"
$ workflow_gate_offenders bypassL.yml   →  SUMMARY offenders=0
```

The corpus id `wf-classifier-path-renamed` only covers the one mutation that destroys the
substring. This is the WR-02 superstring shape from the previous review, re-appearing on the
sibling rule. Impact is bounded — the classifier is a reporter, not a gate — but the suite
certifies "invoked by exact path" and that is not what it checks.

**Fix:** pin the whole trimmed `run:` line the way `WF-INVOCATION` pins the maven line:

```bash
readonly CLASSIFIER_LINE='bash scripts/ci-classify-backend-failure.sh "${RUNNER_TEMP}/backend-tests.log"'
# ... then compare each trimmed line of cls_run for exact equality, as WF-INVOCATION does.
```

---

### WR-02: `WF-CLASSIFIER-GUARD` accepts `if: ${{ !failure() }}` — the negation satisfies the rule and inverts the behaviour

**File:** `scripts/__tests__/failsafe-binding.test.sh:456-462`

**Issue:** `grep -qE 'failure\(\)' <<< "${cls_if}"` matches any expression *containing*
`failure()`, including its negation:

```
$ # if: ${{ !failure() }}
$ workflow_gate_offenders bypassM.yml
SUMMARY offenders=0
```

That guard runs the classifier only on **success** — the precise inverse of the rule's own stated
intent ("an unguarded classifier runs on every green build, and the suite would certify a property
it no longer checks"). The previous review's WR-02 fixed the *scope* of this check (job → step) and
left its *satisfiability* unchanged.

**Fix:** compare the whole `if` expression to the pinned literal, as the maven step's invocation is:

```bash
readonly CLASSIFIER_IF="failure() && steps.backend-tests.outcome == 'failure'"
if [ "$(sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' <<< "${cls_if}")" != "${CLASSIFIER_IF}" ]; then ...
```

Add `wf-classifier-negated-guard` to `BYPASS_CORPUS`.

---

### WR-03: A `HEALTHY_CORPUS` mutation whose anchor moves silently degrades to the baseline and is still counted a PASS

**File:** `scripts/__tests__/failsafe-binding.test.sh:629-652` (`literal_replace`), `1516-1560` (healthy loop)

**Issue:** `literal_replace` is `if ($idx >= 0) { substr(...) }` — a no-op when the old string is
absent, with no signal. Three of the eight healthy ids (`healthy-wf-yaml-comment`,
`healthy-wf-quote-style`, `healthy-wf-extra-step`) locate their anchor with `line_containing`,
which returns the empty string when the anchor is gone; `literal_replace src dst "" ""` then writes
a byte-identical copy. Reproduced against a plausible future workflow that switches the ryuk value
to single quotes:

```
$ apply_healthy_mutation healthy-wf-quote-style wf_future.yml out.yml
$ diff wf_future.yml out.yml
  <IDENTICAL — mutation silently did nothing>
$ workflow_gate_offenders out.yml
SUMMARY offenders=0        # counted as a healthy PASS
```

The bypass side fails loud in the same situation (an unmutated fixture yields `offenders=0`, which
the loop reports as a leaked id), so the two halves of the corpus are asymmetric: bypass is
self-checking, healthy is not. The brief's question "would a corpus entry whose mutation silently
fails to apply be detected?" answers **no** for the healthy half.

**Fix:** make every mutation prove it changed something, in the shared loop rather than per-branch:

```bash
  cmp -s "${HSRC}" "${HDST}" && HEALTHY_INERT+=("${HID}")
```

and assert `${#HEALTHY_INERT[@]}` is 0 (except for `healthy-baseline`, which is a deliberate `cp` —
give it its own subject value, e.g. `baseline`, so the check has no exception clause). Do the same
on the bypass side to turn "leaked" into a distinguishable "leaked" vs "mutation inert" diagnosis.

---

### WR-04: The `[self]` D-08 rule catches one spelling out of eight, and its assertion label is already false about the shipped suite

**File:** `scripts/__tests__/failsafe-binding.test.sh:1489-1492`

**Issue:** The pattern is
`(^|[^A-Za-z0-9_])(grep|awk|sed)([^|]*)("\$\{POM\}"|"\$\{WF\}"|"\$\{CI_CLOUDRUN\}"|"\$\{CI_RAILWAY\}")`
— tool and braced-double-quoted variable on the same line, with no `|` between them. Tested:

```
CAUGHT : grep -qF 'x' "${POM}"
CAUGHT : grep -c 'skipITs' "${POM}" | tr -d ' '
CAUGHT : awk '/plugin/' "${WF}"
MISSED : grep -qF 'x' ${POM}                       # unquoted
MISSED : grep -qF 'x' "$POM"                       # unbraced
MISSED : grep -qF 'x' "backend/pom.xml"            # literal path
MISSED : local p="${POM}"; grep -qF 'x' "$p"       # one alias
MISSED : POM_TEXT="$(cat "${POM}")"; grep -qF 'x' <<< "${POM_TEXT}"
```

Worse, the assertion's own label asserts "no text-matching utility (grep/awk/sed) takes
backend/pom.xml or either workflow file as its subject **anywhere in this suite's non-comment
source**". That is false today: the corpus dispatcher passes `${POM}` / `${CI_RAILWAY}` into
`apply_bypass_mutation`, whose `line_containing` (line 572) runs `grep -F -- "$2" "$1"` and whose
`pom_failsafe_bounds` (lines 660-669) runs `grep -n` and `sed -n` on that same live file. Those
uses are legitimate (fixture derivation, not verdict), but the label does not say "verdict" — it
says "anywhere", and the rule passes only because of the variable renaming through `$1`/`$src`.

**Fix:** two changes. (1) Narrow the label to what is checked: "…no text-matching utility reaches a
**verdict** about the pom or either workflow file". (2) Make the check structural rather than
name-shaped — restrict it to the verdict functions' line range and assert instead that
`pom_binding_offenders`/`workflow_gate_offenders` contain no invocation of `grep|awk|sed` whose
argument list ends in a *path-shaped* token, e.g. extract each function body with
`sed -n '/^pom_binding_offenders()/,/^}/p'` and grep that body for
`(grep|awk|sed)[^<]*\$\{?(pom_path|wf_path|POM|WF|CI_[A-Z]+)\}?` — including the local parameter
names, which the current pattern omits entirely and which are the names the verdict functions
actually use.

---

### WR-05: `WF-RETRY` false-REDs on the word "retry" in a comment inside the maven step's `run:` scalar

**File:** `scripts/__tests__/failsafe-binding.test.sh:414-420`

**Issue:** `grep -qEi 'for .*mvn|until mvn|&& break|retry' <<< "${run_scalar}"` deliberately uses
the raw scalar, on the stated grounds that "this pattern is specific enough not to false-positive".
A bare case-insensitive `retry` is not. Reproduced — the comment is one documenting D-06's own rule:

```
$ # run: |  set -o pipefail
$ #         # D-06: deliberately no retry here — a retry would mask a real regression.
$ #         mvn --batch-mode verify 2>&1 | tee ...
$ workflow_gate_offenders fpA.yml
OFFENDER WF-RETRY: ... attaches a retry mechanism ...
SUMMARY offenders=1
```

The README and CLAUDE.md both state that "a guard that reds on healthy input is its own outage" and
that `HEALTHY_CORPUS` exists to prove the negative direction — but no healthy id adds a comment
inside a `run:` scalar, so this is unobserved.

**Fix:** use `${run_no_comments}` for the hand-rolled-retry probe (a retry hidden in a comment is
not a retry — the function's own comment says so), and tighten `retry` to loop-shaped spellings
(`retry[ _-]?[0-9]*\s*\(`, `while .*mvn`, `until .*mvn`, `&& break`). Add a
`healthy-wf-run-scalar-comment` id to `HEALTHY_CORPUS`.

---

### WR-06: `WF-SKIP-FLAG` false-REDs on a legitimate `MAVEN_OPTS` heap setting

**File:** `scripts/__tests__/failsafe-binding.test.sh:371-379`

**Issue:** `skip_in_env` greps the step's `env` key/value pairs for
`MAVEN_ARGS|MAVEN_OPTS|${skip_pattern}` case-insensitively — banning the *key*, not a skip flag:

```
$ # env:  MAVEN_OPTS: "-Xmx2g"   (a heap tune, no skip flag anywhere)
$ workflow_gate_offenders fpB.yml
OFFENDER WF-SKIP-FLAG: ... passes a test-skipping flag to maven ...
SUMMARY offenders=1
```

Seven Testcontainers ITs in one reactor is exactly the workload that eventually needs `-Xmx`, so
this will fire on a legitimate change and the offender text will misdescribe it.

**Fix:** keep the key ban but check the *value*: red only when a `MAVEN_ARGS`/`MAVEN_OPTS` value
matches `${skip_pattern}`, and keep the unconditional ban for `-Dit.test=`. Add a
`healthy-wf-maven-opts-heap` id to `HEALTHY_CORPUS` so the distinction is locked.

---

### WR-07: A second `<execution>` makes `POM-EXEC-CONFIG` unreachable and turns `POM-GOAL-*` into a false diagnosis, with raw `yq` errors on stderr

**File:** `scripts/__tests__/failsafe-binding.test.sh:228-272`

**Issue:** `goals` and `POM-EXEC-CONFIG` both index `.executions.execution` as a map. With two
`<execution>` elements that node is a sequence, and yq errors:

```
$ # a second <execution id="extra"> carrying its own <configuration><skipITs>true</skipITs></configuration>
$ pom_binding_offenders pomI.xml
Error: cannot index array with 'goals' (strconv.ParseInt: parsing "goals": invalid syntax)   ← stderr
OFFENDER POM-GOAL-IT: the integration-test goal is not bound ...
OFFENDER POM-GOAL-VERIFY: the verify goal is not bound ...
SUMMARY offenders=2
```

It fails closed, which is the right direction — but the diagnosis is wrong (both goals *are*
bound), `POM-EXEC-CONFIG` — the WR-01 rule this round was supposed to have hardened — never
evaluates at all, and a raw `yq` error string reaches the console. `POM-DECL-UNIQUE` does not cover
this: it counts `maven-failsafe-plugin` *plugin* elements, not executions.

**Fix:** normalise the executions node the same way `.project.build.plugins.plugin` already is, and
add an explicit uniqueness rule:

```bash
    local execs
    execs="$(yq '[[.executions.execution] | flatten | .[]]' <<< "${fs_node}")"
    if [ "$(yq 'length' <<< "${execs}")" != "1" ]; then
      echo "OFFENDER POM-EXEC-UNIQUE: the Failsafe element declares $(yq 'length' <<< "${execs}") executions (expected exactly 1) — a second execution can carry its own configuration and diverge the dedup checksum"
      offenders=$((offenders + 1))
    fi
    goals="$(yq '[.[].goals.goal] | flatten' <<< "${execs}")"
    if yq -e '[.[] | select(has("configuration"))] | length > 0' <<< "${execs}" >/dev/null 2>&1; then   # POM-EXEC-CONFIG
```

Add `pom-second-execution` to `BYPASS_CORPUS`.

---

### WR-08: CLAUDE.md and README state two claims that are false as written

**Files:** `CLAUDE.md:80-86`, `scripts/__tests__/README.md:176-186`

**Issue:** Each claim below has a cited proof, but the claim exceeds it.

1. CLAUDE.md: "a shipped self-discipline assertion (`[self] D-08` in the suite) counts
   text-matching-utility invocations against the pom/workflow path variables … and requires zero,
   **so the category cannot be silently reintroduced by a future round**." WR-04 shows five of eight
   reintroduction spellings pass the rule, one of which is a bare literal path. The cited evidence
   (84-10-SUMMARY.md, `Results: 19 passed, 0 failed`) proves the assertion runs and is green; it
   does not prove the "cannot" clause. This is the same overclaim WR-06 of the previous review
   flagged, in a new sentence.
2. README: "the only text matching left anywhere in the suite operates on a `run:` shell scalar the
   parser itself handed over." False — `line_containing`, `pom_failsafe_bounds` and `wf_step_bounds`
   text-match `backend/pom.xml` and `.github/workflows/ci-railway.yml` directly (WR-04).

Everything else I spot-checked in the CLAUDE.md rewrite pairs correctly with its cited SUMMARY,
including the provenance caveat on the CI run — that caveat is the strongest thing in the diff and
should be the template.

**Fix:** (1) "…and requires zero, so a verbatim reintroduction of the deleted extractors is caught;
the rule is name-shaped, so an aliased or literal-path spelling is not — the durable guarantee is
`BYPASS_CORPUS`, not this assertion." (2) "…the only text matching left in the **verdict path**
operates on a `run:` shell scalar the parser handed over; the corpus's fixture-derivation helpers
do text-match the live files, which is what they are for."

---

### WR-09: The corpus non-vacuity floors (18 / 6) sit well below the actual sizes (24 / 8) and do not ratchet

**File:** `scripts/__tests__/failsafe-binding.test.sh:1467-1469`

**Issue:** `BYPASS_NONVACUITY_FLOOR=18` against a 24-id corpus and `HEALTHY_NONVACUITY_FLOOR=6`
against 8 means six bypass ids and two healthy ids can be deleted with the suite reporting
`28 passed, 0 failed`. The floors were set to "the plan's own stated minimums", which was correct
while the corpus was being built and is now six deletions of slack. The corpus is the designated
extension point for every future finding — including all six Criticals above — so its size is the
one number that should only go up.

**Fix:** set both floors to the current sizes (`24` / `8`) and treat raising them as part of adding
an id, exactly as the README already instructs for the ids themselves.

---

### WR-10: `require_parser` hard-pins `version v4.` with no escape, in every environment

**File:** `scripts/__tests__/failsafe-binding.test.sh:69-79`

**Issue:** `grep -qE 'version v4\.'` fails on any future mikefarah yq v5, and `require_parser` has
"NO `CI` conditional and NO skip branch" by design — so a yq major bump (from `brew upgrade`, or an
`actions/runner-images` refresh) turns this suite into `exit 1` locally and in both `test-scripts`
jobs, blocking both deploy workflows, with an error message that says the tool is "not mikefarah yq
v4" rather than "too new". The flavour check (`github.com/mikefarah/yq`) is the part that actually
prevents wrong verdicts; the major pin is a compatibility guess.

**Fix:** keep the flavour check hard, and make the major-version check state the situation
accurately — accept `v4.` or later (`version v([4-9]|[1-9][0-9])\.`) and print "verified against
v4; if this is a newer major, re-run the corpus before trusting it", so a bump is a prompt to
re-verify rather than an unexplained global outage.

## Info

### IN-01: `InternalServerErrorException: Status 500` is near-subsumed by `dockerjava\.api\.exception`

**File:** `scripts/ci-classify-backend-failure.sh:77`

**Issue:** The measured shape is
`Caused by: com.github.dockerjava.api.exception.InternalServerErrorException: Status 500:` (the f1
fixture, line 92 of the test) — which the `dockerjava\.api\.exception` alternative already matches
on the same line. The extra alternative only earns its place on a truncated stack that drops the
package prefix. The 84-12 comment (lines 73-76) rejects a *different* suggested alternative for
exactly this reason, so the standard is the file's own.

**Fix:** either delete it, or add a one-line note that it exists for the package-stripped form,
since the surrounding comment currently reads as if every surviving alternative were
independently load-bearing.

### IN-02: `INFRA_HITS` / `ASSERT_HITS` are matching-*line* counts, reported as "signature matches"

**File:** `scripts/ci-classify-backend-failure.sh:109-110, 144-145, 183-184`

**Issue:** `grep -cE` counts lines containing a match, not matches. A log line carrying two
signatures counts once, and the step summary reports the number as "signature matches". Harmless
to the verdict (only `> 0` is tested), mildly misleading in the emitted evidence and on the run
summary page.

**Fix:** relabel to "matching log lines", or use `grep -oE ... | wc -l` if a true match count is
wanted.

---

## Verification notes

- All probes ran against the **shipped** `pom_binding_offenders()` / `workflow_gate_offenders()` /
  `apply_*_mutation()` functions, sourced verbatim from
  `scripts/__tests__/failsafe-binding.test.sh` (head through line 972), never a reimplementation.
- Fixtures were written to the session scratchpad outside the repository and deleted.
- The one probe that required touching a tracked file (CR-05) was reverted with
  `git checkout --`; `git status --porcelain` afterwards shows only the pre-existing untracked
  `.planning/milestone.lock`.
- Baselines confirmed before and after: `failsafe-binding.test.sh` 28/0,
  `ci-classify-backend-failure.test.sh` 23/0, `ci-wiring.test.sh` 52/0. README's quoted counts
  (28, 23) match the observed `Results:` lines, so `[D-14]` parity holds.
- Verified as **sound**, and deliberately not filed as findings: `pom_anchor_ok` and the
  workflow steps-length anchor gate every code path (truncated / empty / unparseable inputs on both
  sides all produce a named offender, never `offenders=0`); `yq` never writes to the stdout a
  verdict is captured from; all five offender codes with no corpus id (`POM-GOAL-IT`,
  `POM-CLASSESDIR`, `WF-PROFILE`, `WF-PERMISSIONS`, `wf-maven-step-missing`) fire on a constructed
  input, so the 50→19 consolidation dropped no fact; the corpus calls the shipped functions;
  `DISABLE_SHAPE` and the class-name anchoring in `ledger_offenders` behave as documented; and the
  classifier's `at com\.futbold\.` stack-frame anchor is sound for this codebase — all seven ITs
  start containers through the `@Testcontainers` extension on a static field, so no project frame
  can appear in a container-startup trace.

---

_Reviewed: 2026-08-27_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
