# Phase 89: Guard Right-Sizing — Pattern Map

**Mapped:** 2026-09-02
**Files analyzed:** 6 edit targets (no new files created this phase)
**Analogs found:** N/A — every target IS its own analog (in-file precedent). See below.

## Scope note

This phase creates **zero new files**. Every change is an edit to an existing file, so the usual
"new file → external analog" mapping does not apply. What follows instead is exact, line-numbered
current-state extraction for each edit target, plus the in-file precedent the one new symbol
(`expected_offenders()`) must copy verbatim in style.

## File Classification

| File | Role | Data Flow | Nature of edit |
|------|------|-----------|-----------------|
| `scripts/__tests__/failsafe-binding.test.sh` | test (bash guard) | batch/static-analysis | add `expected_offenders()`, rewrite bypass driver loop, replace/keep specific assertions, delete `[self] D-08` block, patch `require_parser()` diagnostics (WR-01) |
| `scripts/__tests__/README.md` | config/doc | N/A | move the pinned assertion-count figure for `failsafe-binding.test.sh` |
| `CLAUDE.md` | config/doc | N/A | rewrite calibration rule 3; sweep the TEST-08-guard section's now-false claims |
| `.planning/STATE.md` | doc | N/A | remove/rewrite NR-87-01 line 56 |
| `.planning/MILESTONES.md` | doc | N/A | remove/rewrite NR-87-01 line ~45 and its "Known Gaps" + "Closeout note" mentions |
| `.planning/PROJECT.md` | doc | N/A | remove/rewrite lines 44, 69, 366 (NR-87-01 + line-cap framing) |
| `.planning/REQUIREMENTS.md` | doc (parsed table) | N/A | flip TEST-19 row Status from `Pending` to `Complete` (line 119); checkbox line 54 |

## Pattern Assignments

### 1. `expected_offenders()` — the one new symbol (D-89-02)

**In-file analog #1 — `bypass_subject()`** (`scripts/__tests__/failsafe-binding.test.sh:2032-2042`):
```bash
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
```

**In-file analog #2 — `healthy_subject()`** (lines 2043-2056), same shape, three-way case with a
named exception clause (`healthy-baseline`) before the wildcard `pom-*`/`wf-*` prefixes, ending in
an identical FATAL/exit 2 default.

**In-file analog #3 — head of `apply_bypass_mutation()`** (lines 1044-1055 quoted above the corpus,
full case dispatch starts at line 1046):
```bash
apply_bypass_mutation() {
  local id="$1" src="$2" dst="$3"
  case "${id}" in
    pom-relocate-bare)
      ...
      ;;
```
No default/FATAL branch currently exists on `apply_bypass_mutation()` itself (it relies on
`bypass_subject()`'s prior FATAL to prevent an unknown id ever reaching it) — do not copy an
absent-default shape into the new function; `expected_offenders()` must have its own explicit
`*) FATAL … exit 2` per D-89-02, matching `bypass_subject()`/`healthy_subject()`, not
`apply_bypass_mutation()`.

**Exact FATAL wording idiom to mirror** (both existing defaults use this shape — echo to stderr,
prefix `FATAL:`, name the function, quote the offending id, state what it should have matched,
then `exit 2`):
```
"FATAL: <function_name> — id '$1' matches neither <a> nor <b>" >&2; exit 2
```
For `expected_offenders()` this becomes something like
`"FATAL: expected_offenders — id '$1' has no declared expected-offender set" >&2; exit 2` (exact
wording is Claude's discretion per CONTEXT.md).

**The declaration shape CONTEXT.md locks (§Specific Ideas), reproduced verbatim:**
```bash
expected_offenders() {
  case "$1" in
    wf-or-true)        echo "WF-RUN-BODY" ;;
    pom-relocate-bare) echo "POM-MEMBERSHIP" ;;
    *) echo "FATAL: expected_offenders — unknown id '$1'" >&2; exit 2 ;;
  esac
}
```
Note this stub only handles single-code ids. Ids whose corpus mutation trips more than one rule
(e.g. anything touching `WF-ENV-CASCADE-CLOSED`, emitted from three call sites — see §Offender
Code Inventory below) need a multi-line `echo` (one code per line, matching `OFFENDER <code>:`
line shape) so the driver's set-comparison can dedupe/sort consistently — mechanics left to
Claude's discretion (CONTEXT.md §Claude's Discretion).

---

### 2. The bypass driver loop — full current text to rewrite (D-89-01, D-89-03)

`scripts/__tests__/failsafe-binding.test.sh:2075-2116`, verbatim:
```bash
BYPASS_LEAKED=()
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
  # as ITS OWN failure mode rather than folded into "leaked": on the bypass side an inert mutation
  # already yields zero offenders and would otherwise be indistinguishable from a genuine hole in
  # the verdict function, sending a reader hunting for the wrong fault.
  if cmp -s "${BSRC}" "${BDST}"; then
    BYPASS_INERT+=("${BID}")
    continue
  fi
  if [ "${BEXT}" = "xml" ]; then
    BOUT="$(pom_binding_offenders "${BDST}")"
  else
    BOUT="$(workflow_gate_offenders "${BDST}")"
  fi
  BCOUNT="$(sed -n 's/^SUMMARY offenders=\([0-9]*\)/\1/p' <<< "${BOUT}")"
  if ! [ "${BCOUNT:-0}" -ge 1 ] 2>/dev/null; then
    BYPASS_LEAKED+=("${BID}")
  fi
done
BYPASS_LEAKED_LIST="$(IFS=,; echo "${BYPASS_LEAKED[*]:-}")"
assert_eq "[corpus] every bypass spelling in BYPASS_CORPUS (${BYPASS_CORPUS_SIZE} ids) produces at least one offender from the shipped pom_binding_offenders()/workflow_gate_offenders() — a leaked id would be named here: ${BYPASS_LEAKED_LIST:-none}" \
  "0" "${#BYPASS_LEAKED[@]}"
BYPASS_INERT_LIST="$(IFS=,; echo "${BYPASS_INERT[*]:-}")"
assert_eq "[corpus] no bypass mutation in BYPASS_CORPUS silently did nothing (fixture byte-identical to its source) — a moved anchor degrading to a no-op would otherwise be reported as a leaked id, sending a reader hunting for a hole in the verdict function when the real fault is the anchor; an inert id would be named here: ${BYPASS_INERT_LIST:-none}" \
  "0" "${#BYPASS_INERT[@]}"
```

**What D-89-01/D-89-03 change, precisely:**
- The `BCOUNT -ge 1` line (2106) and its `assert_eq` (2111) are **replaced**, not kept alongside,
  by an exact-set-equality comparison: extract `OFFENDER <code>:` lines from `BOUT`, normalise
  (case/sort per Claude's discretion), compare against `expected_offenders("${BID}")`'s set, and
  accumulate mismatched ids into a new list (e.g. `BYPASS_MISMATCHED`) feeding one `assert_eq`.
- The inert-mutation block (lines 2091-2099, `BYPASS_INERT` + its `assert_eq` at 2114) **stays
  unchanged** (D-89-04) — do not fold it into the new mismatch check.
- `BYPASS_LEAKED`/`BYPASS_LEAKED_LIST` (lines 2075, 2107-2110, 2111-2112) are retired in favour of
  the new mismatch accumulator — same array-then-`IFS=,`-join-then-`assert_eq` idiom, reused
  verbatim in shape.
- Net assertion count for this loop stays **2** (inert stays, `>=1` swaps for exact-set) —
  count-neutral per D-89-01/D-89-03.

**The HEALTHY driver loop — sibling that must NOT change** (lines 2126-2181), for contrast/
non-interference verification: identical two-assertion shape (`HEALTHY_REDDENED` +
`HEALTHY_INERT`), but compares against a fixed target of **zero** offenders rather than a
per-id expected set, and additionally branches three ways in its subject dispatch (`pom`/`wf`/
`baseline`) versus the bypass loop's two-way (`pom`/`wf`). D-89-10 leaves this loop untouched.

---

### 3. Offender-code inventory (raw material for `expected_offenders()`)

Every `echo "OFFENDER <code>: …"` emission site, with line number, from
`scripts/__tests__/failsafe-binding.test.sh`:

**Uppercase rule codes** (pom): `POM-DECL-UNIQUE`(244), `POM-MEMBERSHIP`(257),
`POM-PLUGIN-KEYSET`(292), `POM-CONFIG-KEYSET`(300), `POM-EXEC-KEYSET`(308),
`POM-EXECUTION-KEYSET`(316), `POM-GOAL-IT`(326), `POM-GOAL-VERIFY`(330),
`POM-FAILIFNOTESTS`(339), `POM-CLASSESDIR`(344), `POM-LOCAL-VERSION`(358),
`POM-EXEC-CONFIG`(373), `POM-SKIP-HATCH`(381), `POM-RERUN`(385), `POM-SKIP-PROPERTY`(409)

**Lowercase structural codes** (pom): `pom-parse-failed`(225), `pom-anchor-failed`(232),
`pom-node-not-found`(268)

**Uppercase rule codes** (workflow): `WF-RUN-BODY`(491), `WF-SKIP-FLAG`(507), `WF-PROFILE`(515),
`WF-SHELL`(528), `WF-REAPER-SCOPE`(539, 685, 689 — **3 call sites**), `WF-ENV-CLOSED`(558),
`WF-PERMISSIONS`(574), `WF-DEPLOY-ANCHOR`(602), `WF-DEPLOY-NEEDS-CLOSED`(624),
`WF-DEPLOY-UNCONDITIONAL`(643), `WF-DEPLOY-NEEDS-BACKEND`(652), `WF-GATING-CONTINUE-ON-ERROR`(674),
`WF-ENV-CASCADE-CLOSED`(720, 725, 735 — **3 call sites**), `WF-ENV-INJECTION`(752),
`WF-CLASSIFIER-PATH`(772), `WF-CLASSIFIER-GUARD`(789), `WF-CLASSIFIER-ORDER`(800), `WF-RETRY`(813)

**Lowercase structural codes** (workflow): `wf-parse-failed`(433), `wf-job-anchor-failed`(444),
`wf-maven-step-missing`(461), `wf-classifier-step-missing`(466)

**Multi-call-site codes to design around** (an id whose mutation trips one of these could legally
produce 1, 2, or 3 `OFFENDER` lines of the *same* code depending which env level/route it hits —
`expected_offenders()`'s dedupe strategy determines whether the expected set records the code once
or N times):
- `WF-REAPER-SCOPE` — job-level env (685), workflow-level env (689), plus the maven-step-env
  absence check (539)
- `WF-ENV-CASCADE-CLOSED` — job-level cascade (720), workflow-level cascade (725), container-node
  route (735)

(`ledger_offenders()`'s own `OFFENDER ${class}:` emissions at lines 882/892 are a separate
D-03/quarantine check unrelated to the bypass/healthy corpus and out of scope for this phase's
`expected_offenders()`.)

---

### 4. `require_parser()` — WR-01 patch target (D-89-17, D-89-18)

**Current text**, `scripts/__tests__/failsafe-binding.test.sh:57-96`, capability-probe section at
80-95:
```bash
  # Capability probe (D-88-02): exercises the three yq constructs whose failure mode is a
  # plausible-but-wrong ANSWER rather than a crash, instead of pinning a banner major version.
  local probe_xml probe_map probe_true probe_false
  probe_xml="$(yq -p=xml -o=json -I=0 '.r.a."+@id"' <<< '<r><a id="1">x</a></r>' 2>/dev/null || true)"
  probe_map="$(yq -o=json -I=0 '[.. | select(type == "!!map") | select(has("k"))] | length' <<< $'a:\n  k: 1\nb:\n  z: 2' 2>/dev/null || true)"
  probe_true=0; yq -e 'contains(["x"])' <<< '["x","y"]' >/dev/null 2>&1 || probe_true=$?
  probe_false=0; yq -e 'contains(["z"])' <<< '["x","y"]' >/dev/null 2>&1 || probe_false=$?
  if [ "${probe_xml}" != '"1"' ] || [ "${probe_map}" != "1" ] \
     || [ "${probe_true}" != "0" ] || [ "${probe_false}" = "0" ]; then
    echo "FATAL: the 'yq' on PATH cannot do what this suite needs (capability probe failed)." >&2
    echo "  version banner: ${version_banner}" >&2
    echo "  probe results — xml-attr: ${probe_xml:-<empty>} (want \"1\"), map-count: ${probe_map:-<empty>} (want 1)," >&2
    echo "  -e true/false exit: ${probe_true}/${probe_false} (want 0/non-zero)." >&2
    echo "  Pin a known-good mikefarah build: brew install yq   (macOS) — preinstalled on ubuntu-latest." >&2
    exit 1
  fi
```

**The review's suggested patch (88-REVIEW.md WR-01) — DO NOT apply verbatim, it has two named
defects (D-89-18):**
1. It captures `probe_xml_err`/`probe_map_err` **before** the `if`, so both probes re-run on every
   green run. **Fix: move the `2>&1 1>/dev/null` capture lines inside the failure branch**, which
   always ends in `exit 1` — no cost on the passing path.
2. It surfaces with `[ -n "${probe_xml_err}" ] && echo … >&2`, which — under this suite's
   `set -euo pipefail` (line 2) — makes an *empty* capture return non-zero and kill the script
   before the "Pin a known-good mikefarah build" hint prints. **Fix: print unconditionally** with
   `${probe_xml_err:-<none>}` / `${probe_map_err:-<none>}` defaults, no `&&` guard.

Corrected shape to implement (composited from the review's captures + both CONTEXT.md fixes):
```bash
if [ "${probe_xml}" != '"1"' ] || [ "${probe_map}" != "1" ] \
   || [ "${probe_true}" != "0" ] || [ "${probe_false}" = "0" ]; then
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
```
Diagnostics-only, no fail-closed path change (D-89-21) — the pass/fail predicate on the outer `if`
is byte-identical to today's.

---

### 5. The `[self] D-08` block to delete (D-89-19)

**Exact boundaries**, `scripts/__tests__/failsafe-binding.test.sh:2214-2270` inclusive (the whole
comment header, the non-vacuity floor PASS/FAIL branch, and the `assert_eq`), followed by a bare
`echo` at line 2271 that must be preserved as the section's blank-line separator (it currently
separates this block from `print_results` below).

**Immediately precedes** (line 2213, end of prior section, itself preceded by an `echo` at 2212):
```bash
# POM-RERUN (D-06's rerun-knob prohibition) is asserted above, inside the [binding]
# pom_binding_offenders aggregate — folded in during 84-10's parsed-document migration.
echo
```

**Immediately follows** (lines 2273-2274):
```bash
print_results
verify_own_assertion_count "failsafe-binding.test.sh"
```

**What's inside, precisely, for the deletion diff:**
- Lines 2214-2250: pure comment (header banner + three explanatory paragraphs — "WHAT THIS
  ASSERTION ACTUALLY CHECKS", "LEGITIMATE text-matching call sites", "Comment-stripping is
  LOAD-BEARING") — **not** assertion-count-affecting, but is the ~30-line disclaimer D-89-19 cites
  as "explaining why the assertion does not do what its name suggests."
- Lines 2251-2252: `SELF_SRC`/`SELF_SRC_NO_COMMENTS` variable setup — feeds only this block, safe
  to delete with it.
- Lines 2254-2266: the non-vacuity floor `if`/`else` (PASS/FAIL banner + `PASS_COUNT`/`FAIL_COUNT`
  increment) — **this DOES affect the assertion count** in the informal PASS/FAIL-banner sense but
  is not an `assert_eq` call; it increments the same counters `assert_eq` does, so removing it
  changes `verify_own_assertion_count`'s totals exactly like removing an assertion would.
- Lines 2268-2270: `TEXT_MATCH_ON_STRUCTURED_SUBJECT="$(grep -cE …)"` + the **one `assert_eq`**
  D-89-20 counts as "removes one."

So the block contributes **two** PASS/FAIL-counted checks (the non-vacuity floor branch AND the
`assert_eq`) to `PASS_COUNT + FAIL_COUNT`, not one — **flag this explicitly to the planner**:
D-89-20's "removes one" language may need reconciling against `verify_own_assertion_count`'s literal
counter arithmetic (which counts both the floor branch and the `assert_eq` as one "PASS:"/"FAIL:"
line each). Re-derive the actual before/after `PASS_COUNT + FAIL_COUNT` delta at implementation
time by running the suite before and after, per D-89-16's general "re-derive, don't trust the
doc" discipline — do not assume the delta is exactly 1 without measuring.

**Retain verbatim** (D-89-19's explicit keep-list) — `line_containing()`, `pom_failsafe_bounds()`,
`wf_step_bounds()` (all defined earlier in the file, ~980-1036) — these are unaffected by the
deletion and must not be touched.

---

### 6. `scripts/__tests__/README.md` — the pinned assertion-count figure to move (D-89-20)

Section header at line 181: `### \`failsafe-binding.test.sh\``. The parsed figure
`verify_own_assertion_count` reads is extracted by `readme_assertion_count_for()`
(`_helpers.sh:156-164`) via the regex `\*\*[0-9]+ assertions\.\*\*` inside that subsection (stops
at the next `### ` heading, currently `### \`identity-scrub.test.sh\`` at line 366). The exact
`**NN assertions.**` sentence for this suite must be located inside lines 181-365 and its number
decremented by however many `PASS_COUNT+FAIL_COUNT` actually drops (see §5's caveat above) — this
phase's plan must `grep -n 'assertions\.\*\*' scripts/__tests__/README.md` in the 181-365 range at
implementation time to find and edit the exact line; it was not manually re-quoted here to avoid
citing a number that D-89-19's actual code change may not match 1:1.

**The `verify_own_assertion_count` mechanism itself** (`_helpers.sh:173-204`, quoted in full above
in the raw read) — no changes needed to this function; it is the consumer, not an edit target.

---

## Shared Patterns

### FATAL-default case dispatch (applies to `expected_offenders()`)
**Source:** `bypass_subject()` / `healthy_subject()`, `failsafe-binding.test.sh:2032-2056`
**Apply to:** the new `expected_offenders()` function — same `case … *) echo "FATAL: <fn> — …" >&2; exit 2 ;; esac` shape, same comment idiom crediting the WR-01 round-4 lesson if a comment is added.

### Array-then-join-then-assert_eq idiom (applies to the rewritten bypass loop)
**Source:** `BYPASS_LEAKED`/`BYPASS_INERT` accumulation, `failsafe-binding.test.sh:2075-2115`
**Apply to:** the new mismatch accumulator replacing the `>=1` check — declare an empty array before the loop, `+=()` inside it, `IFS=,; echo "${ARR[*]:-}"` to build the message list, one `assert_eq "[corpus] …: ${LIST:-none}" "0" "${#ARR[@]}"` after the loop.

### No-CI-conditional, fail-closed everywhere (D-89-21, D-88-03/04)
**Source:** `require_parser()` (`failsafe-binding.test.sh:57-96`), `require_perl` (~100-120)
**Apply to:** everything touched in this phase — no new skip branch, no env escape hatch, in either the corpus driver or the WR-01 diagnostic patch.

### `mktemp`-only fixture discipline (D-89-05, D-89-22)
**Source:** `CORPUS_FIXTURE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/gsd-failsafe-corpus-XXXXXX")"` (`failsafe-binding.test.sh:1946`) plus its paired `trap … EXIT` cleanup (1948)
**Apply to:** the D-89-05 one-off negative-control manual check (must use a `mktemp` copy, never committed, never in repo root — session scratchpad or `local/` per CLAUDE.md).

## Documentation Edit Targets — exact current text

### `CLAUDE.md` calibration rule 3 (D-89-11/12/13/14 rewrite target)
Full current text is calibration rule 3 in the "Testing & Verification → Calibration" section
(already loaded into this session's system context verbatim — starts "**Proportionality
ceiling — a guard may not outgrow what it guards.**" and ends with the "Treat 6,027 as the new
hard ceiling, not as licence for the next exceedance." sentence, including both the R-86-01-a `+8`
and Phase-88 `+16` exceedance narratives). D-89-14 removes both narratives outright (moved to
MILESTONES.md/89-SUMMARY.md, not rewritten in place, mirroring the D-88-13 precedent). D-89-11/12
replace the global-number framing with per-suite prose naming a subject and justifying size against
it, with no number. D-89-13 additionally requires this rewritten rule (or an adjacent one) to
record `failsafe-binding.test.sh` by name as the one disproportionate suite, with the stated reason
(~1,115 lines of mutation appliers/fixture helpers/corpus drivers vs. ~698 lines of verdict logic)
and "not brought under threshold this phase."

### `CLAUDE.md` § "The TEST-08 guard … how to extend it" (falsified by D-89-19/D-89-08)
Two sub-paragraphs to sweep, both already loaded verbatim in this session's system context:
1. The sentence beginning **"`BYPASS_CORPUS` (48 ids) / `HEALTHY_CORPUS` (16 ids) is the durable
   guarantee…"** — the `48` figure becomes stale the moment D-89-06/07 retire redundant ids
   (post-reduction count is measured at implementation time, not assumed); update to the
   post-reduction number or to prose that doesn't hardcode a count that will drift again, per
   Claude's discretion.
2. The paragraph beginning **"Do not trust the `[self] D-08` assertion as proof the technique
   class is closed…"** — this entire paragraph refers to an assertion D-89-19 deletes. It must be
   removed or rewritten to reflect that the corpus (now asserting exact offender sets per D-89-01)
   is the sole durable guarantee, with no `[self] D-08` assertion existing to be mistrusted.

### `.planning/STATE.md:56` (verbatim current line)
```
- **NR-87-01** (open, operator call) — `ImportHistoryTable.test.tsx` is 70 lines guarding a 54-line
```
(continues onto the next line(s) — read lines 56-59 at implementation time for the full sentence
before editing.) TEST-19/D-89-15/16 close this: NR-87-01 was already closed 2026-08-31
(87-SECURITY.md), so this STATE.md line is stale and must be removed or updated to reflect closure.

### `.planning/MILESTONES.md` (verbatim, three touch points)
- Line 45 (Known Gaps list): `- **NR-87-01** (open, operator call) — `ImportHistoryTable.test.tsx` is 70 lines guarding a`
- The "Closeout note" paragraph (same file, further down — contains
  `**NR-87-01** (`ImportHistoryTable.test.tsx` is 70 lines guarding a 54-line component — closing it means dropping one of the four tests the plan pinned)`)
Both must be reconciled with the 87-SECURITY.md closure record (53 vs 54, CLOSED 2026-08-31).
Historical/archived narration under `.planning/milestones/**` proper is explicitly EXCLUDED from
this sweep (CLAUDE.md doc-link-gate note) — only the **live** `MILESTONES.md` top-level file is a
target, not the archived phase dirs it links to.

### `.planning/PROJECT.md` lines 44, 69, 366 (verbatim)
- Line 44 (v4.4 scoping list): `- **Per-id expected-rule assertion, then retire the 17 redundant corpus ids.** 48 bypass ids exercise 26 distinct rule signatures, and the driver asserts only \`offenders >= 1\` — so an id can pass by tripping a rule it does not target. The ordering is load-bearing…`
  — becomes stale prose once TEST-16/17 land (the "not yet done" framing must flip to done, or the
  bullet removed since it now describes shipped, not planned, work).
- Line 69: `- **Replace the global \`scripts/__tests__\` line cap with per-file proportionality** — calibration rule 3 applied per suite instead of as one shared number that couples unrelated suites. Also closes **NR-87-01** under the same rule.`
  — same treatment: this phase IS that replacement, so the bullet moves from planned to done.
- Line 366 (v4.2-close historical section, "`yq` v5 escape hatch" + line-cap bullets and NR-87-01
  bullet) — this is inside a `<details><summary>Previous: v4.2 …</summary>` historical block;
  verify at implementation time whether it counts as "live" (top-level PROJECT.md, not an archived
  milestone dir) — CLAUDE.md's doc-link-gate carve-out is for `.planning/milestones/**`, and
  PROJECT.md itself is NOT under that path, so treat line 366 as live and reconcile it too, or
  confirm with `git blame`/context whether it's already framed as historical-narration (in which
  case leave it, matching the "historical records … are excluded by design" carve-out's *intent*
  even though PROJECT.md isn't literally under `milestones/**`).

### `.planning/REQUIREMENTS.md` (parsed enum — write exactly `Complete`)
- Line 119: `| TEST-19 | Phase 89 | Pending |` → Status cell becomes exactly `Complete` (never free
  text — CLAUDE.md's REQUIREMENTS.md Status-column rule; the table schema is
  `Requirement | Phase | Status` and `mark-complete` only flips from `Pending`/`Gaps
  Found`/`In Progress`).
- Line 54 checkbox: `- [ ] **TEST-19**: NR-87-01 is closed — \`ImportHistoryTable.test.tsx\` is smaller than the 54-line` (continues to next line) → flip to `- [x]`.

### TEST-19 closure evidence already on record (re-derive counts, D-89-16)
- `frontend/src/features/import/ImportHistoryTable.tsx` — **54 lines** (measured just now via `wc -l`).
- `frontend/src/features/import/ImportHistoryTable.test.tsx` — **53 lines** (measured just now via `wc -l`).
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-SECURITY.md:75` carries the full closure
  record (NR-87-01 row, `CLOSED 2026-08-31, operator-approved`), quoted in full above.
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-02-PLAN.md:49` carries the
  re-derive-at-verification lesson (quoted in full above) — cite this exact must_have text if the
  plan needs to explain why re-measurement (not trusting this document) is required.

## Portability check (bash 3.2.57 constraint)

Grepped `scripts/__tests__/` for bash-4+ constructs (`declare -A`, `${var,,}`, `${var^^}`,
`mapfile`, `readarray`): none found in the corpus/driver logic inspected. The suite currently uses
only indexed arrays (`BYPASS_CORPUS=(...)`, `BYPASS_LEAKED+=(...)`), `case` dispatch, `sed`/`awk`/
`grep` pipelines, and `$(...)` command substitution — all bash-3.2-safe. `expected_offenders()`
must stay within this same vocabulary (no associative arrays, per D-89-02's hard constraint).

## Metadata

**Files scanned:** `scripts/__tests__/failsafe-binding.test.sh` (2,282 lines, full read across two
passes), `scripts/__tests__/_helpers.sh` (211 lines, targeted reads), `scripts/__tests__/README.md`
(targeted grep + reads around lines 181-407, 471-476), `CLAUDE.md` (already in session context),
`.planning/STATE.md`, `.planning/MILESTONES.md`, `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`
(targeted greps/reads), `.planning/milestones/v4.3-phases/87-frontend-fixes/87-SECURITY.md` and
`87-02-PLAN.md` (targeted reads), `.planning/phases/88-guard-portability-yq-v5-escape-hatch/
88-REVIEW.md` (WR-01 section, full read).
**Analog search scope:** in-file only (no new files this phase) plus the three doc/plan files
containing TEST-19's closure record and WR-01's origin.
**Pattern extraction date:** 2026-09-02
