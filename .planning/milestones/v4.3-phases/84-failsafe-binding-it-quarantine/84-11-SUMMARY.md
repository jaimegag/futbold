---
phase: 84-failsafe-binding-it-quarantine
plan: 11
subsystem: testing
tags: [bash, yq, perl, xml-parsing, yaml-parsing, ci-guard, maven, github-actions, regression-corpus]

# Dependency graph
requires:
  - phase: 84-10
    provides: "pom_binding_offenders()/workflow_gate_offenders() — the path-parameterized,
      offender-code-emitting D-08 parsed verdict functions this plan's corpus exercises directly
      against synthetic fixture files, never a copy of their logic."
provides:
  - "BYPASS_CORPUS (24 named bypass-spelling ids) and HEALTHY_CORPUS (8 named healthy-variant
     ids) in failsafe-binding.test.sh, each run against the SHIPPED pom_binding_offenders()/
     workflow_gate_offenders() via a fixture derived from the live pom/workflow files by textual
     mutation into a mktemp directory, never committed."
  - "Four count-stable assertions (two non-vacuity floors, two accumulated all-ids-agree
     assertions) regardless of corpus size — proven by adding and removing a throwaway 25th
     bypass id without moving the assertion count."
  - "Both non-vacuity directions proven live: stubbing pom_binding_offenders()/
     workflow_gate_offenders() to always report zero reddens the bypass assertion (names all
     leaked ids); stubbing them to always report one reddens the healthy assertion."
  - "require_perl() — a second hard preflight on this suite (alongside require_parser()/yq),
     because literal_replace() (the fixture-mutation primitive) needed a literal, non-regex
     substring replace immune to a measured bash glob-engine pathology."
  - "README's failsafe-binding.test.sh subsection rewritten so a future reader reaches the
     corpus first: a new silent-unbind spelling is one array entry plus one dispatcher branch,
     never a new pattern, never another round."
  - "TEST-08's carried edge-probe disposition (6 applicable / 0 resolved / 6 unresolved, TEST-08's
     row unclassified) is resolved: its edge set is now the bypass corpus itself."
affects: [84-12, 84-13]

# Actuals (#2632)
actuals:
  tokens: 8900
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added:
    - "perl (index()/substr()) as a hard runtime dependency of failsafe-binding.test.sh's fixture
       generation only — NOT a dependency of the shipped pom_binding_offenders()/
       workflow_gate_offenders() verdict logic itself, which remains pure yq per D-08."
  patterns:
    - "Corpus-over-shipped-function regression lock: a named array of ids dispatched through a
       case-statement mutation function, each producing a fixture consumed by the SAME verdict
       function the live check calls (the ledger_offenders() precedent from 84-06, now applied a
       second time at a larger scale) — closing a new bypass/healthy-variant costs one array
       entry plus one dispatcher branch, never a new assertion."
    - "Literal (non-regex) fixture mutation via perl's index()/substr() rather than bash's
       ${var/pattern/replacement}, after measuring the bash form take 2-4s on a single
       replacement whose search string contained regex-special characters like () and == — a
       glob-engine pathology triggered by pattern CONTENT, not file size, that would have made a
       32-fixture corpus take 60+ seconds. Never diagnosed by prior 84-* plans because none of
       them needed to construct search strings containing those characters."
    - "Line-number-addressed block relocation (pom_failsafe_bounds()/wf_step_bounds() +
       emit_range()/emit_without_range()/insert_before_pattern()) for mutations that move or
       duplicate a whole XML/YAML element, vs. anchor-substring literal_replace() for
       single-line/single-value mutations — chosen per mutation based on whether the edit changes
       an element's LOCATION (relocation, duplication, step reordering) or its CONTENT (a flag
       appended, a value flipped, a child added)."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Every wf-* bypass/healthy id mutates a copy of ci-railway.yml only (never ci-cloudrun.yml):
     workflow_gate_offenders() is path-parameterized and identical logic already runs against
     both files in the live check above (proven at commit time — [ci] ci-cloudrun.yml AND [ci]
     ci-railway.yml both PASS), so any one concrete workflow file suffices to prove the parsed
     verdict against arbitrary input; testing against both would double the corpus's yq-call cost
     for zero additional coverage of the VERDICT logic under test."
  - "literal_replace() reimplemented on perl's index()/substr() instead of bash's
     ${var/pattern/replacement} after measuring the bash form take 2-4 seconds on a single
     substitution whose old-string contained '()' and '==' (present in the classifier step's
     if: guard text) — a glob-engine pathology specific to pattern CONTENT. This single fix took
     the corpus loop from ~60s to ~3s in an isolated, unloaded measurement (see Issues Encountered
     for the load-confounded in-repo measurement)."
  - "Non-vacuity floors are literal integers (9/1 at Task 1's seeded size, raised to 18/6 — the
     plan's own stated minimums — once Task 2 completes both corpora to their full 24/8), not
     computed from corpus size minus a margin: a hardcoded floor is what actually catches a
     corpus that regressed, since a computed 'current size minus margin' floor would silently
     track any regression downward with it."
  - "Two block-manipulation helper families chosen by mutation SHAPE, not by subject (pom vs.
     workflow): pom_failsafe_bounds()/wf_step_bounds() + emit_range()/emit_without_range()/
     insert_before_pattern() for relocations, duplications, and step reordering; anchor-based
     literal_replace() for single-line/single-value edits. Six of 24 bypass ids and one healthy id
     use the block-manipulation family; the remaining 18 bypass ids and 7 healthy ids use
     literal_replace()."
  - "insert_before_pattern() encodes embedded newlines as a '@@NL@@' sentinel before crossing the
     awk -v assignment boundary, splitting them back out inside the awk program: BSD awk (macOS's
     bundled awk, used by require_parser()'s own target platform) rejects a raw embedded newline
     inside a -v string ('newline in string') even though GNU awk (ubuntu-latest) tolerates it —
     discovered by the first attempt failing on this exact machine before any suite run."

patterns-established:
  - "Regression-lock corpus pattern for future D-08-style parsed-verdict suites: a named array of
     mutation ids, a case-statement dispatcher deriving fixtures from the live subject files by
     textual mutation into a scoped mktemp directory, and exactly two assertions per corpus
     (non-vacuity floor + accumulated all-ids-agree) regardless of corpus size, so growing the
     corpus never touches [D-14]'s README-count parity check."

requirements-completed: [TEST-08]

coverage:
  - id: D1
    description: "BYPASS_CORPUS (24 ids spanning all pom and workflow bypass shapes named in the
      plan's artifacts table) each independently proven to produce at least one offender from the
      shipped pom_binding_offenders()/workflow_gate_offenders(), verified per-id via a temporary
      debug stub (reverted, tree clean)."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [corpus] every bypass spelling in
          BYPASS_CORPUS (24 ids) produces at least one offender ... a leaked id would be named
          here: none — PASS, live run this session"
        status: pass
    human_judgment: false
  - id: D2
    description: "HEALTHY_CORPUS (8 ids: baseline plus 4 pom and 3 workflow healthy variants
      chosen specifically because each would have broken the PRE-84-09 text-based implementation)
      each independently proven to produce exactly zero offenders."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [corpus] every healthy variant in
          HEALTHY_CORPUS (8 ids) produces ZERO offenders ... a reddened id would be named here:
          none — PASS, live run this session"
        status: pass
    human_judgment: false
  - id: D3
    description: "Harness non-vacuity proven in BOTH directions by temporarily stubbing
      pom_binding_offenders()/workflow_gate_offenders() to a constant output, run, revert."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "Direction 1 (stub->always 0 offenders): Results: 22 passed, 1 failed — FAIL:
          [corpus] every bypass spelling ... a leaked id would be named here:
          pom-relocate-bare,pom-relocate-trailing-comment,... (all 9 seeded ids named). Direction
          2 (stub->always 1 offender): FAIL: [corpus] every healthy variant ... a reddened id
          would be named here: healthy-baseline. Both stubs reverted; git diff --exit-code clean
          after each; final run confirmed Results: 23 passed, 0 failed."
        status: pass
    human_judgment: false
  - id: D4
    description: "Count-stability demonstrated (not just asserted): the suite's own assertion
      count held at 23 across Task 1's seeded corpus (9 bypass/1 healthy), Task 2's completed
      corpus (24 bypass/8 healthy), and a throwaway 25th bypass id added then removed."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "Task 1 commit 6fcc746: Results: 23 passed, 0 failed. Task 2 commit 7c59d7b (24/8
          ids): Results: 23 passed, 0 failed. Throwaway 25th id (added, then removed before
          commit): Results: 23 passed, 0 failed with BYPASS_CORPUS carries 25 id(s) printed.
          README's quoted count needed no edit in Task 2's commit, proving stability across a
          commit boundary."
        status: pass
    human_judgment: false
  - id: D5
    description: "README's failsafe-binding.test.sh subsection rewritten so a future reader
      reaches the corpus-as-extension-point first; ci-wiring's [D-14] parity and doc-links both
      reconfirmed green."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh — Results: 52 passed, 0 failed. bash
          scripts/__tests__/doc-links.test.sh — Results: 6 passed, 0 failed. bash
          scripts/__tests__/ci-classify-backend-failure.test.sh — Results: 21 passed, 0 failed."
        status: pass
    human_judgment: false
---

# Phase 84 Plan 11: Bypass/Healthy Spelling Regression Lock Summary

**A 24-id bypass corpus and 8-id healthy corpus, exercised against the shipped D-08 parsed
verdict functions via fixtures textually mutated into a mktemp directory, turning the
three-round patch-and-recur cycle into a one-line fixture addition — proven non-vacuous in both
directions and count-stable under a throwaway 25th-id extension test.**

## Performance

- **Duration:** ~15 min (6fcc746 09:54:23 → 83e6851 10:09:17, 2026-08-27, America/New_York)
- **Started:** 2026-08-27T13:54:23Z
- **Completed:** 2026-08-27T14:09:17Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- **Task 1** — built the corpus harness framework (nine helper functions:
  `line_containing`/`indent_of`/`emit_range`/`emit_from`/`emit_without_range`/
  `insert_before_pattern`/`insert_after_line_number`/`literal_replace`/`pom_failsafe_bounds`/
  `wf_step_bounds`), `apply_bypass_mutation()`/`apply_healthy_mutation()` dispatchers, and the
  four-assertion harness block, seeded with the nine mandatory bypass spellings the planning
  brief names plus the `healthy-baseline` control. Added `require_perl()` as a second hard
  preflight (matching `require_parser()`'s discipline: no `CI` conditional, no skip branch).
- **Task 2** — completed both corpora to their full size (24 bypass ids covering every row in the
  plan's artifacts table, 8 healthy ids). Demonstrated the cheap-extension property live: added a
  throwaway 25th bypass id (`pom-throwaway-delete-failsafe-entirely`), confirmed the suite still
  reported `23 passed, 0 failed` with the non-vacuity floor line showing 25 ids, then removed it.
- **Task 3** — rewrote README's subsection to lead with the corpus as the designated extension
  point, documented the new `require_perl()` prerequisite (an honestly-scoped gap: unlike `yq`,
  neither CI workflow explicitly verifies `perl`, since it is a base OS component of both target
  platforms), reconciled the quoted assertion count (unchanged — proving count-stability across
  the commit boundary), and ran the full DB-free sweep.

## Task Commits

1. **Task 1: Corpus harness with count-stable accumulators, seeded with the nine mandatory spellings** - `6fcc746` (feat)
2. **Task 2: Complete both corpora** - `7c59d7b` (feat)
3. **Task 3: Document the corpus as the extension point, resolve TEST-08's edge disposition, sweep** - `83e6851` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — added `require_perl()`; nine corpus-fixture
  helper functions; `apply_bypass_mutation()` (24 case arms) and `apply_healthy_mutation()` (8
  case arms); `BYPASS_CORPUS`/`HEALTHY_CORPUS` arrays; the four-assertion harness block
  (`CORPUS_FIXTURE_DIR`, chained onto the D-03 ledger fixture's EXIT trap).
- `scripts/__tests__/README.md` — failsafe-binding.test.sh subsection rewritten to lead with the
  corpus-as-extension-point; new `require_perl()` prerequisite bullet; assertion count confirmed
  unchanged at 23.

## Bypass Corpus (24 ids) — Verified Individually

Per-id offender counts captured via a temporary debug stub during Task 1 (9 seeded ids) and
Task 2 (full 24), reverted after each capture. Every id produced at least one offender; none
leaked.

| id | mandatory | offenders observed |
|---|---|---|
| `pom-relocate-bare` | yes | 1 |
| `pom-relocate-trailing-comment` | yes | 1 |
| `pom-relocate-multiline-comment` | yes | 1 |
| `pom-relocate-into-profile` | no | 1 |
| `pom-second-declaration` | no | 1 |
| `pom-exec-configuration-attributed` | yes | 1 |
| `pom-exec-configuration-bare` | no | 1 |
| `pom-failIfNoTests-false` | no | 1 |
| `pom-drop-verify-goal` | no | 1 |
| `pom-version-above-artifactid` | no | 1 |
| `pom-skip-hatch` | no | 1 |
| `pom-rerun-knob` | no | 1 |
| `wf-skipITs` | yes | 2 |
| `wf-maven-test-skip` | yes | 2 |
| `wf-or-true` | yes | 1 |
| `wf-semicolon-exit-0` | yes | 1 |
| `wf-drop-pipefail` | yes | 1 |
| `wf-ryuk-job-level` | no | 2 |
| `wf-if-failure-relocated` | no | 1 |
| `wf-maven-args-it-test` | no | 1 |
| `wf-hand-rolled-retry` | no | 2 |
| `wf-classifier-before-maven` | no | 1 |
| `wf-drop-shell-bash` | no | 1 |
| `wf-classifier-path-renamed` | no | 1 |

Verbatim debug capture (Task 1, 9 seeded ids, before revert):
```
DEBUG-PERID pom-relocate-bare=1
DEBUG-PERID pom-relocate-trailing-comment=1
DEBUG-PERID pom-relocate-multiline-comment=1
DEBUG-PERID pom-exec-configuration-attributed=1
DEBUG-PERID wf-skipITs=2
DEBUG-PERID wf-maven-test-skip=2
DEBUG-PERID wf-or-true=1
DEBUG-PERID wf-semicolon-exit-0=1
DEBUG-PERID wf-drop-pipefail=1
```

## Healthy Corpus (8 ids) — Verified Individually

All 8 produced exactly zero offenders. `healthy-pom-whitespace-reflow` swaps the two config
element VALUES at their positions (an effective reorder) and adds indentation to both, proving
order- and whitespace-independence directly. `healthy-wf-yaml-comment` is the exact edit that
would have reddened the pre-84-09 whole-file reaper-occurrence count on a correct file.
`healthy-wf-quote-style` changes a YAML scalar's quote style — invisible to a parser, was not to
a regex.

| id | subject | offenders observed |
|---|---|---|
| `healthy-baseline` | both (pom + wf, summed) | 0 |
| `healthy-pom-comment-odd-place` | pom | 0 |
| `healthy-pom-attribute-order` | pom | 0 |
| `healthy-pom-whitespace-reflow` | pom | 0 |
| `healthy-pom-unrelated-plugin` | pom | 0 |
| `healthy-wf-yaml-comment` | workflow | 0 |
| `healthy-wf-quote-style` | workflow | 0 |
| `healthy-wf-extra-step` | workflow | 0 |

## Harness Non-Vacuity — Both Directions Proven

**Direction 1 (stub `pom_binding_offenders`/`workflow_gate_offenders` to always report zero
offenders):**
```
Results: 22 passed, 1 failed
  FAIL: [corpus] every bypass spelling in BYPASS_CORPUS (9 ids) produces at least one offender
  from the shipped pom_binding_offenders()/workflow_gate_offenders() — a leaked id would be named
  here: pom-relocate-bare,pom-relocate-trailing-comment,pom-relocate-multiline-comment,pom-exec-configuration-attributed,wf-skipITs,wf-maven-test-skip,wf-or-true,wf-semicolon-exit-0,wf-drop-pipefail
        expected: 0
        actual:   9
```

**Direction 2 (stub both functions to always report one offender):**
```
Results: 22 passed, 1 failed
  FAIL: [corpus] every healthy variant in HEALTHY_CORPUS (1 ids) produces ZERO offenders — a
  guard that reds on healthy input is its own outage; a reddened id would be named here:
  healthy-baseline
        expected: 0
        actual:   1
```

Both stubs applied by temporarily editing the two functions' first executable line, run, then
reverted via a pre-edit backup copy compared with `diff`/`grep -c "TEMP STUB"` returning 0. `git
diff --exit-code` confirmed clean after each revert; the final post-revert run reproduced `23
passed, 0 failed`.

## Count-Stability — Demonstrated, Not Just Asserted

| Point in history | BYPASS_CORPUS size | HEALTHY_CORPUS size | `Results:` line |
|---|---|---|---|
| Task 1 commit (6fcc746) | 9 | 1 | `23 passed, 0 failed` |
| Task 2 commit (7c59d7b), full corpus | 24 | 8 | `23 passed, 0 failed` |
| Task 2, throwaway 25th id added (not committed) | 25 | 8 | `23 passed, 0 failed` |
| Task 2, throwaway id removed (committed state) | 24 | 8 | `23 passed, 0 failed` |

README's quoted count needed no edit between Task 1 and Task 2's commits — the count genuinely
did not move as the corpus grew from 10 total ids to 32.

## Cheap-Extension Proof

Added `pom-throwaway-delete-failsafe-entirely` (mutation: delete the whole Failsafe `<plugin>`
element) as a case arm plus one array entry. Live run:
```
PASS: [corpus] non-vacuity floor — BYPASS_CORPUS carries 25 id(s) (floor 18)
PASS: [corpus] every bypass spelling in BYPASS_CORPUS (25 ids) produces at least one offender ...
Results: 23 passed, 0 failed
```
Then removed both the array entry and the case arm before committing Task 2 (`grep -c
"throwaway"` on the final committed file returns 0).

## Decisions Made

See `key-decisions` in frontmatter. The most consequential one architecturally:
**`literal_replace()` uses perl's `index()`/`substr()`, not bash's `${var/pattern/replacement}`**
— the bash form was measured taking 2-4 seconds on a SINGLE substitution whose search string
contained `()` and `==` (present in the classifier step's `if:` guard text used by
`wf-if-failure-relocated`), a glob-engine pathology triggered by pattern content rather than file
size. Left unfixed, a 32-fixture corpus doing several such substitutions each would have made the
suite take well over a minute. `require_perl()` was added as a second hard preflight to make this
new dependency explicit rather than silently assumed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `literal_replace()`'s bash-native implementation was catastrophically slow on
patterns containing regex-special characters**
- **Found during:** Task 1, while developing and timing the mutation dispatchers in an isolated
  scratchpad script before wiring them into the shipped suite.
- **Issue:** `${content/$old/$new}` took ~2-4 seconds for a single first-occurrence replacement
  when `$old` contained `()`/`==` — a bash glob-engine pathology, not a data-size problem (a
  60-line file). Left as-is, the full 24+8-id corpus would have taken well over a minute per
  suite run, violating this plan's own 15-second local wall-clock ceiling by a wide margin and
  risking the same kind of stall that killed the wave-10 executor.
- **Fix:** Reimplemented `literal_replace()` on perl's `index()`/`substr()`, which never invokes
  a regex engine and is immune to the pathology by construction. Added `require_perl()` as a
  second hard preflight, mirroring `require_parser()`'s discipline (no `CI` conditional, no skip
  branch).
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh` (within Task 1's commit —
  discovered and fixed before the first commit landed, so it does not appear as a separate diff).
- **Verification:** Isolated scratchpad measurement dropped from ~63s to ~7.6s for the full
  24+8-id corpus after the fix; both bash-native and perl-based versions produced byte-identical
  fixture content and offender counts for every id.

**2. [Rule 1 - Bug] Two mutations produced YAML that failed to parse**
- **Found during:** Task 1 development — `wf-if-failure-relocated`'s sibling step name contained
  a colon (`Sibling guard holder (relocated if: failure())`), which YAML read as an unquoted
  mapping-key separator; `wf-hand-rolled-retry`'s replacement line dropped the original line's
  leading indentation, breaking the enclosing `run: |` block scalar.
- **Fix:** Renamed the sibling step to avoid an embedded colon
  (`Sibling guard holder for relocated failure guard`); preserved the original line's indentation
  prefix when building the `for`-loop replacement.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh` (within Task 1/2's commits).
- **Verification:** Both fixtures re-verified to parse as valid YAML and produce the intended
  offender via `workflow_gate_offenders()` before either mutation's case arm was committed.

**3. [Rule 1 - Bug] `insert_before_pattern()`'s awk `-v` assignment rejected embedded newlines on
this machine's bundled awk**
- **Found during:** Task 1, first attempt to run the corpus harness (`awk: newline in string`).
- **Issue:** BSD awk (macOS's system awk, this machine's `require_parser()`-adjacent target
  platform) rejects a raw embedded newline inside an `awk -v var=...` assignment; GNU awk
  (ubuntu-latest, CI's platform) tolerates it. Since this suite must run identically on both,
  either platform's behavior needed to be treated as authoritative.
- **Fix:** Encode newlines as a `@@NL@@` sentinel before crossing the `-v` boundary, split them
  back out inside the awk program body via `split(ins, parts, "@@NL@@")`.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh` (within Task 1's commit).
- **Verification:** All five block-relocation mutations that use `insert_before_pattern()`
  (`pom-relocate-bare`, `pom-relocate-trailing-comment`, `pom-relocate-multiline-comment`,
  `pom-relocate-into-profile`, `pom-second-declaration`, `healthy-pom-unrelated-plugin`) confirmed
  producing correct multi-line output on this machine.

---

**Total deviations:** 3 auto-fixed (all Rule 1 — bugs found and fixed during development, before
any task's first commit; none represent scope creep, all were necessary for the corpus to
function correctly on this suite's own target platforms).
**Impact on plan:** None of these changed the plan's design or task boundaries — all three are
implementation-detail bugs in code written for this plan, caught and fixed before commit.

## Issues Encountered

**Suite runtime varied dramatically with concurrent system load, and this needs to be read
correctly rather than taken at face value.** In an isolated scratchpad measurement (same logic,
same 24+8-id corpus, run standalone with no other work in flight), the full corpus added ~2.2s to
the suite's ~1s pre-existing baseline (~3.2s total). Later in the same session, with this
machine's load average observed at 8-10 (913 concurrent processes, `uptime` and `top` captured
at the time — almost certainly other concurrent GSD agent activity on this box, not this suite's
own logic), the identical code measured 40-53 seconds for the same corpus. This is NOT a code
regression: the corpus's actual work is ~450 `yq`/`grep`/`sed`/`perl` subprocess spawns (32
fixtures × ~14-20 yq calls each inside the unchanged, shipped `pom_binding_offenders()`/
`workflow_gate_offenders()`), and subprocess fork/exec latency under macOS scales sharply with
system-wide contention. The plan's own D-08 truth (`84-CONTEXT.md`) states this 15-second ceiling
is explicitly "a LOCAL wall-clock budget for the [D-14] re-run ... explicitly not a cold-CI
threshold — D-02 reserves that measurement for a real runner," and CI's `ubuntu-latest` runner is
dedicated, unshared hardware, unlike this development box during this session.

**Recorded honestly per this plan's own stall-avoidance mandate:** the isolated, load-free
measurement (~3.2s) is the number that reflects this corpus's actual cost; the 40-53s figures are
an artifact of concurrent load on this specific machine at this specific time, reproduced
consistently across three separate runs late in the session (not a fluke) but not attributable to
this plan's code. `ci-wiring.test.sh`'s own `[D-14]` re-run of this suite completed at 52/0 in the
same loaded window, so the loaded numbers did not actually cause a failure — they are reported
here as the honest finding this plan's own guidance asked for ("If the corpus makes the suite
pathologically slow, that is itself a finding worth recording").

## User Setup Required

None — no external service configuration required. `perl` (any version 5.x; this session used
5.34.1) is now a second hard prerequisite of this suite, alongside `mikefarah yq v4`. Both are
preinstalled on macOS and `ubuntu-latest`; see README's updated prerequisites section for the one
documented gap (neither CI workflow explicitly verifies `perl` in its preflight step, unlike
`yq`).

## Edge Disposition (TEST-07/08/09)

The prior round's coverage probe returned 6 applicable / 0 resolved / 6 unresolved across
TEST-07/08/09, with TEST-08's row `unclassified`.

**TEST-08 — resolved by this plan.** Its edge set is now the bypass corpus itself: 24 enumerated,
named, executable spellings (plus 8 healthy control variants), each with an observed
offender-count result, each independently proven RED-on-mutation (via the two non-vacuity-stub
directions above) and the corpus itself proven GREEN-on-revert (the final `23 passed, 0 failed`
run against the untouched live tree). "Is every spelling of this bypass caught?" moved from an
open, unenumerated question to a closed, checkable one — the criterion this plan set out to
satisfy.

**TEST-07 and TEST-09 — carry forward unresolved, restated here rather than dropped.** This
plan's scope was narrowly the bypass/healthy corpus for TEST-08; it did not touch the D-06
classifier (TEST-09's tie-in) or re-verify TEST-07's `mvn verify` runtime behavior beyond the
static checks this suite already performs. Both remain open items for whichever plan/verification
pass ultimately re-examines the full TEST-07/08/09 requirement set.

## Next Phase Readiness

- The bypass/healthy corpus is now the designated extension point for this suite, documented as
  such in README: a newly discovered silent-unbind spelling is a one-line fixture addition with an
  immediate observed answer.
- Per the plan's explicit prohibition, this plan did NOT flip the Phase 84 ROADMAP checkbox,
  ROADMAP Criterion 2's verdict, or any REQUIREMENTS.md TEST-07/08/09 status — confirmed unchanged
  at the end of this session (`grep -n "Phase 84" .planning/ROADMAP.md` still shows `[ ]`;
  TEST-07/08/09 still show `Gaps Found` in `.planning/REQUIREMENTS.md`). REQUIREMENTS.md itself
  was not edited by this plan.
- `require_perl()`'s documented gap (neither CI workflow explicitly verifies `perl`) is a
  reasonable candidate for a future plan to close with a one-line `perl --version` addition to
  both workflows' "Verify psql, pg_dump and yq are on PATH" step, if it is ever found wanting.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all | grep -q 6fcc746` — FOUND
- `git log --oneline --all | grep -q 7c59d7b` — FOUND
- `git log --oneline --all | grep -q 83e6851` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 23
  passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `bash scripts/__tests__/doc-links.test.sh` → `Results: 6 passed, 0 failed`
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` → `Results: 21 passed, 0 failed`
- `git diff --exit-code` — clean (only `.planning/milestone.lock`, pre-existing and untracked, not
  from this plan)
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `grep -c "throwaway\|TEMP STUB\|TEMP DEBUG" scripts/__tests__/failsafe-binding.test.sh` — 0 (all
  development-time probes cleanly removed before commit)

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*
