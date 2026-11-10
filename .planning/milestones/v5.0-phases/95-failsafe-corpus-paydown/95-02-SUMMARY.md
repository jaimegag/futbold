---
phase: 95-failsafe-corpus-paydown
plan: 02
subsystem: testing
tags: [bash, corpus, table-driven, failsafe-binding, tdd-adjacent-guard]

# Dependency graph
requires:
  - phase: "95-01"
    provides: "corpus_split_record / corpus_table_preflight / payload_expand /
      apply_table_mutation — the generic table-driven engine, proven on a 3-id thin slice; the
      D-12 before/after capture instrument and D-11 baseline"
provides:
  - "The fully converted failsafe-binding.test.sh: all 42 corpus ids run through the table-driven
    mechanism (32 through four generic ops, 10 through apply_corpus_mutation's bespoke case) —
    no parallel id-keyed structures remain"
  - "apply_corpus_mutation — the single dispatch point replacing apply_bypass_mutation()/
    apply_healthy_mutation()"
  - "CLAUDE.md's calibration paragraph and scripts/__tests__/README.md updated to describe the
    shipped file"
affects: []

# Actuals (#2632)
actuals:
  tokens: 15088
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Single dispatch function (apply_corpus_mutation) routing generic ops to a shared engine
      (apply_table_mutation) and structural ids to a bespoke case — replaces two parallel
      hand-written appliers with one fail-loudly default"
    - "literal_replace_string — a string-level analog of literal_replace()'s perl index()/substr()
      swap, used by replace-in-line to avoid bash's glob-pattern ${var/pattern/replacement}
      mistreating a target containing []/()/== as a bracket/glob expression"
    - "payload_expand's trailing @END@ sentinel — prevents command-substitution trailing-newline
      stripping from silently dropping a deliberate blank-line payload (@NL@ as the last sentinel)"

key-files:
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - CLAUDE.md
    - scripts/__tests__/README.md
  created: []

key-decisions:
  - "wf-new-ungated-job corrected from after-line to before-line (D-04's classification table in
    95-CONTEXT.md misclassified it): its branch builds the new job block BEFORE the deploy: anchor
    line, not after it. Read from the actual branch code, not the table, per the plan's own
    instruction to derive each id's op from its existing branch."
  - "healthy-pom-unrelated-plugin converted cleanly to before-line — no bespoke fallback needed.
    Its anchor (</plugins>) has no regex metacharacters and is unique in backend/pom.xml, so the
    literal before-line op reaches the same line the awk-based insert_before_pattern() route did,
    byte-for-byte (confirmed by every D-12 capture diff being empty across all three tasks)."
  - "Fixed a command-substitution bug in payload_expand(): a payload ending in the @NL@ sentinel
    (wf-new-ungated-job, healthy-wf-extra-step — a deliberate blank line before the anchor) had its
    trailing newline silently stripped by the caller's own \"$(payload_expand ...)\" capture. Fixed
    with a trailing @END@ marker, stripped by each caller after capture."
  - "Recovered a D-05 provenance-comment gap left by plan 01's tracer: healthy-wf-deploy-container's
    84-15 comment was dropped when its branch was converted in plan 01 and never carried forward.
    Re-added above its corpus record in this plan's Task 1."
  - "Extended the gitignored D-12 capture instrument (local/95-offender-capture/capture-offenders.sh)
    with a third declare-f shape-detection branch for apply_corpus_mutation — the two branches
    plan 01 built could not express the fully-merged dispatch shape Task 3 produces. This is the
    SAME detection mechanism the instrument's own header comment already documents, applied to a
    shape that did not exist when the instrument was written; the offender/fixture comparison logic
    itself was not touched."
  - "Relocated corpus_split_record/corpus_table_preflight/payload_expand/apply_table_mutation to sit
    BEFORE apply_corpus_mutation in the file (previously the tracer had left them after), so the
    'helpers-plus-appliers' D-11 measurement region is one coherent cluster ending at
    apply_corpus_mutation's closing brace, matching the region's original intent (ending at the
    last/outermost applier function)."
  - "Trimmed two driver-loop comments and one historical-reference comment to net the corpus-drivers
    region strictly below its 130-line baseline (126 vs 130) after the merge — verbosity that
    survived the merge but was no longer load-bearing given the simpler unconditional dispatch call."

requirements-completed: [TEST-20]

coverage:
  - id: D1
    description: "All 42 corpus ids run through the table-driven mechanism: 16 after-line, 6
      before-line, 7 replace-in-line, 3 delete-line, 10 bespoke — matching the plan's final op
      vocabulary table exactly"
    verification:
      - kind: other
        ref: "grep -oE '│(after-line|before-line|replace-in-line|delete-line|bespoke)│' | sort | uniq -c -> 16/6/10/3/7"
        status: pass
    human_judgment: false
  - id: D2
    description: "apply_bypass_mutation()/apply_healthy_mutation() no longer exist; apply_corpus_mutation()
      is the single dispatch point, ending in one fail-loudly exit 2 naming both op and id"
    verification:
      - kind: other
        ref: "sed -n for both old function names -> empty; injected unknown-op record on a discarded mktemp
          copy -> exit 2, 'FATAL: apply_corpus_mutation — unknown op bogus-op for id pom-relocate-bare'"
        status: pass
    human_judgment: false
  - id: D3
    description: "D-07 holds: the three verdict functions are byte-identical to the pre-phase baseline
      after the full conversion and merge"
    verification:
      - kind: other
        ref: "diff of pom_binding_offenders/workflow_gate_offenders/ledger_offenders bodies against
          baseline-suite.sh -> empty (all three)"
        status: pass
    human_judgment: false
  - id: D4
    description: "D-12 holds: the before/after offender+fixture capture diff is empty across all 42
      fixtures at every task boundary (Task 1, Task 2, Task 3, and after the file reorg)"
    verification:
      - kind: other
        ref: "diff -r local/95-offender-capture/before local/95-offender-capture/after -> empty, 4 times"
        status: pass
    human_judgment: false
  - id: D5
    description: "D-11 holds: all three named regions and the file total are measurably smaller than
      the pre-phase baseline, with no target set in advance"
    verification:
      - kind: other
        ref: "454<513, 181<203, 126<130, 2051<2136 — local/95-offender-capture/measurements-after.txt"
        status: pass
    human_judgment: false
  - id: D6
    description: "D-10 holds: suite stays green at exactly 31 assertions; README pin unchanged"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh -> Results: 31 passed, 0 failed; self-count OK"
        status: pass
    human_judgment: false
  - id: D7
    description: "D-14 holds: CLAUDE.md and scripts/__tests__/README.md land in the same commit as the
      final code change, describing the shipped file with re-derived figures"
    verification:
      - kind: other
        ref: "git show --stat HEAD lists failsafe-binding.test.sh, CLAUDE.md, and README.md together"
        status: pass
    human_judgment: false
  - id: D8
    description: "The doc-link gate's result is unchanged from HEAD — no new dead path introduced by
      the D-14 edits, verified in a clean throwaway worktree (not the working tree)"
    verification:
      - kind: other
        ref: "git worktree add --detach; bash scripts/__tests__/doc-links.test.sh -> Results: 5 passed,
          1 failed (the one known pre-existing .planning/research/SUMMARY.md citation)"
        status: pass
    human_judgment: false

duration: 95min
completed: 2026-09-14
status: complete
---

# Phase 95 Plan 02: Corpus paydown payoff — merge the appliers, land the docs Summary

**Converted the remaining 39 corpus ids onto the delimited-record table (16 after-line, 6
before-line, 7 replace-in-line, 3 delete-line, 10 bespoke), merged `apply_bypass_mutation()`/
`apply_healthy_mutation()` into a single `apply_corpus_mutation()` dispatcher, and shipped the
CLAUDE.md/README.md doc updates in the same commit — all three named regions measurably smaller
than the pre-phase baseline (454/181/126 lines, 2,051 total vs 513/203/130/2,136), the D-12
before/after capture diff empty throughout, and the suite still green at exactly 31 assertions.**

## Performance

- **Duration:** ~95 min
- **Started:** 2026-09-14T19:45:00Z (approx)
- **Completed:** 2026-09-14T21:20:00Z (approx)
- **Tasks:** 3
- **Files modified:** 3 tracked (`scripts/__tests__/failsafe-binding.test.sh`, `CLAUDE.md`,
  `scripts/__tests__/README.md`); 1 gitignored artifact updated
  (`local/95-offender-capture/capture-offenders.sh`) + 1 gitignored artifact created
  (`local/95-offender-capture/measurements-after.txt`)

## Accomplishments

- Task 1: converted 22 after-line/before-line-family ids (19 newly converted, 3 already done by
  plan 01's tracer) — including a D-04 correction (`wf-new-ungated-job` reassigned from
  after-line to before-line, derived from its actual branch code) and a fix to `payload_expand()`
  for a command-substitution bug that silently dropped a deliberate trailing blank line.
- Task 2: converted the remaining 10 ids (7 replace-in-line, 3 delete-line), adding
  `literal_replace_string()` — a perl-based, non-glob string substring swap avoiding the
  pathology bash's `${var/pattern/replacement}` has on patterns containing `[`/`]`/`()`/`==`.
- Task 3: merged the two hand-written appliers into `apply_corpus_mutation()`, renamed the
  `legacy` scaffold op to `bespoke` across all 10 structural ids, simplified both driver loops to
  a single unconditional call, reorganised the file so the record-support helpers sit before the
  dispatcher, re-derived all D-11 measurements, and landed the CLAUDE.md/README.md doc updates in
  the same commit.
- No parallel id-keyed structure remains: one record per id, one applier
  (`apply_corpus_mutation`), one fail-loudly default.

## Task Commits

1. **Task 1: after-line/before-line families — 22 records** — `40878e9` (refactor)
2. **Task 2: replace-in-line/delete-line families — 10 records** — `ef84e99` (refactor)
3. **Task 3: merge appliers, re-measure, land docs** — `c6b1a82` (refactor)

**Plan metadata:** this SUMMARY commit (below)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — all 42 corpus ids now carry a real op; the
  `legacy` scaffold is gone; `apply_bypass_mutation()`/`apply_healthy_mutation()` deleted,
  replaced by `apply_corpus_mutation()`; `apply_table_mutation()` gained `before-line`,
  `replace-in-line`, `delete-line`; new `literal_replace_string()` helper. File total 2,182 →
  2,051 (this plan; 2,136 → 2,051 across the whole phase).
- `CLAUDE.md` — calibration paragraph rewritten with re-derived figures (2,051 lines guarding 596
  lines across the three subject files), records the Phase 95 paydown, keeps the re-derive/No
  number instructions and the corpus-machinery-vs-verdict-functions distinction intact.
- `scripts/__tests__/README.md` — repointed the one stale `apply_bypass_mutation()` reference to
  describe the generic-op-or-bespoke-branch extension path; the three surviving primitive names
  (`line_containing`, `pom_failsafe_bounds`, `wf_step_bounds`) needed no repoint.
- `local/95-offender-capture/capture-offenders.sh` (gitignored) — added a third
  `declare -f apply_corpus_mutation` shape-detection branch.
- `local/95-offender-capture/measurements-after.txt` (gitignored) — the D-11 after-measurement,
  same anchors as `measurements-before.txt`.

## D-11 Before/After Measurements (re-derived, same anchors as plan 01's baseline)

| Region | Anchors | Before | After | Delta |
|---|---|---|---|---|
| helpers-plus-appliers | `line_containing()`'s header through the closing `}` of the last applier function (`apply_healthy_mutation()` before the merge, `apply_corpus_mutation()` after) | 513 | 454 | -59 |
| corpus declaration | the 84-11 corpus banner through the line before `BYPASS_CORPUS_SIZE=` | 203 | 181 | -22 |
| corpus drivers | `BYPASS_CORPUS_SIZE=` through the line before `# No silent-skip escape hatch` | 130 | 126 | -4 |
| file total | — | 2,136 | 2,051 | -85 |

No target, budget, or ceiling was set in advance or recorded in the repository — CLAUDE.md's "No
number" rule and D-11 both forbid it; these are a measured snapshot, not a threshold.

## LC_ALL=C Verdict (D-03 hazard re-check, after full conversion + merge)

`LC_ALL=C bash scripts/__tests__/failsafe-binding.test.sh` — exit 0, `Results: 31 passed, 0
failed`, self-count OK. Matches the default-locale verdict and plan 01's own LC_ALL=C recording —
the parameter-expansion record split stayed locale-safe through the bulk conversion.

## healthy-pom-unrelated-plugin Outcome

**Converted cleanly to `before-line` — no bespoke fallback needed.** Its anchor (`</plugins>`)
has no regex metacharacters and is unique in `backend/pom.xml`, so the literal `before-line` op
(via `line_containing` + `literal_replace`) reaches the identical line the original awk-based
`insert_before_pattern()` route did. Confirmed byte-for-byte across all three tasks' D-12 capture
diffs (all empty, including the trailing-whitespace-at-EOF edge case the plan flagged as the
named fallback trigger — no such difference was observed).

## Correction to CONTEXT.md's Op Classification

`wf-new-ungated-job` was listed in 95-CONTEXT.md's D-04 table under the `after-line` family, but
its branch builds the new job block (`wf-new-ungated-job-fixture: ...`) BEFORE the `  deploy:`
anchor line, not after it — an after-line op applied to this branch would have produced the
opposite ordering. Reassigned to `before-line` per the plan's own instruction to derive each id's
op from its actual branch code rather than trust the classification table. This was the one
misclassification CONTEXT.md itself flagged as a known possibility ("at least one known
misclassification").

## Final Assertion Total

**31 — unchanged.** The suite reported exactly 31 assertions before this plan (plan 01's
baseline) and still reports exactly 31 after the full conversion and merge. The README pin
(`scripts/__tests__/README.md:381`, "**31 assertions.**") did not need to move.

## Decisions Made

See `key-decisions` in the frontmatter — six decisions: the `wf-new-ungated-job` op correction,
the `healthy-pom-unrelated-plugin` clean-conversion outcome, the `payload_expand()`
command-substitution fix, the recovered `healthy-wf-deploy-container` provenance comment, the
capture instrument's third shape-detection branch, and the file reorganisation that keeps the
helpers-plus-appliers measurement region coherent.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] payload_expand() silently dropped a trailing blank-line sentinel**
- **Found during:** Task 1 (first D-12 diff against `wf-new-ungated-job` and `healthy-wf-extra-step`)
- **Issue:** A payload ending in the `@NL@` sentinel (a deliberate blank line before the anchor)
  had its trailing newline stripped by the caller's own `"$(payload_expand ...)"` command
  substitution — bash strips ALL trailing newlines from command substitution output. This produced
  a missing blank line in both fixtures, caught directly by the D-12 diff (`121d120 <` in the
  before/after fixture diff).
- **Fix:** `payload_expand()` now emits a trailing `@END@` sentinel; every caller strips it via
  `"${expanded%@END@}"` after capture, which preserves the newline since it is no longer the
  literal last character of the captured string.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** D-12 diff clean on re-run; `diff -r before after` empty.
- **Committed in:** `40878e9` (Task 1 commit)

**2. [Rule 1 - Bug] D-05 provenance comment dropped by plan 01's tracer conversion**
- **Found during:** Task 1 (provenance grep-count acceptance check)
- **Issue:** `healthy-wf-deploy-container`'s `84-15` comment ("a container node on the DEPLOY
  job...") existed in the pre-phase baseline but was not carried forward when plan 01's tracer
  converted this id to the generic `after-line` op — a D-05 requirement gap, not something this
  plan's own task introduced, but discovered while verifying this task's own provenance-count
  acceptance criterion.
- **Fix:** Re-added the comment directly above the `healthy-wf-deploy-container` corpus record.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** `grep -c 84-15` against baseline and current file both return 20.
- **Committed in:** `40878e9` (Task 1 commit)

**3. [Rule 3 - Blocking] D-12 capture instrument could not express the fully-merged dispatch shape**
- **Found during:** Task 3 (first `capture-offenders.sh after` run against the merged applier)
- **Issue:** The gitignored capture instrument (built in plan 01) branches on `declare -f
  bypass_subject` to select between a "pre-refactor" and a "post-refactor" shape, but the
  "post-refactor" branch itself hard-codes a check for `CR_OP == "legacy"` routing to
  `apply_bypass_mutation`/`apply_healthy_mutation` (now deleted) or `apply_table_mutation`
  otherwise — neither path could express `apply_corpus_mutation`, and no bespoke id could ever be
  processed (they would hit `apply_table_mutation`'s own unknown-op FATAL).
- **Fix:** Added a third `declare -f apply_corpus_mutation` branch using the SAME
  shape-detection mechanism the instrument's own header comment documents — not a change to any
  offender/fixture comparison logic, just recognizing a shape that did not exist when the
  instrument was written.
- **Files modified:** `local/95-offender-capture/capture-offenders.sh` (gitignored)
- **Verification:** `capture-offenders.sh after` runs clean; D-12 diff against `before/` empty.
- **Committed in:** N/A (gitignored artifact, not committed; documented here per plan discretion)

**4. [Rule 1 - Bug] Corpus-drivers region measured larger than baseline after the merge**
- **Found during:** Task 3 (D-11 re-measurement, first pass)
- **Issue:** The merged driver loops' explanatory comments (retained from the pre-merge if/else
  structure) were longer than what the simpler unconditional `apply_corpus_mutation` call needed,
  leaving the corpus-drivers region at 133 lines — 3 OVER the 130-line baseline, failing the
  "all three region figures are smaller" acceptance criterion.
- **Fix:** Trimmed two driver-loop comments (the `corpus_split_record` call-site notes) and one
  `healthy-baseline` branch comment to their essential content, without losing the WR-01/D-89
  provenance they carry.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** Region re-measured at 126 lines (< 130 baseline); suite re-run green at 31;
  D-12 diff re-confirmed empty.
- **Committed in:** `c6b1a82` (Task 3 commit)

---

**Total deviations:** 4 auto-fixed (2 Rule 1 bugs directly in the tracked file, 1 Rule 1 bug in
the gitignored instrument, 1 Rule 3 blocking-issue fix in the gitignored instrument).
**Impact on plan:** None affected the corpus id set, the verdict functions, or D-07/D-09. All
were necessary to deliver the plan's own must_haves (D-11's "measurably smaller" claim, D-12's
byte-identical proof); no scope creep.

## Issues Encountered

None beyond the deviations documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- The code-and-docs work is complete: the corpus machinery collapsed onto a table-driven
  mechanism, the verdict functions untouched (byte-identical, proven), and the docs describe the
  shipped file.
- **95-03-PLAN.md exists and is next** (`depends_on: ["95-02"]`, `autonomous: false`) — it
  discharges D-13 by pushing `main` and observing a real CI run of `test-scripts`, re-confirming
  D-01 through D-12/D-14 against the pushed commit rather than an intermediate one. It requires
  developer authorization (workflow dispatch, a push) and is therefore not something this
  executor runs unattended — it was intentionally out of this plan's scope (95-02 covers the
  code+docs conversion only).
- No blockers for 95-02 itself. `scripts/__tests__/doc-links.test.sh`'s one known red
  (`.planning/research/SUMMARY.md` citation from `.planning/STATE.md`) is unchanged and remains
  explicitly out of this phase's scope per STATE.md's own "Known reds" note.

## Self-Check: PASSED

- `scripts/__tests__/failsafe-binding.test.sh` — FOUND, `bash -n` parses clean
- `CLAUDE.md` — FOUND, calibration paragraph updated
- `scripts/__tests__/README.md` — FOUND, primitive-name sentence unchanged (verified still
  accurate), stale applier reference repointed
- `local/95-offender-capture/measurements-after.txt` — FOUND (gitignored)
- Commits `40878e9`, `ef84e99`, `c6b1a82` — FOUND in `git log --oneline`
- `bash scripts/__tests__/failsafe-binding.test.sh` — Results: 31 passed, 0 failed (re-confirmed)
- `diff -r local/95-offender-capture/before local/95-offender-capture/after` — empty (re-confirmed)
- `bash scripts/__tests__/doc-links.test.sh` in a clean throwaway worktree — Results: 5 passed, 1
  failed (the one known pre-existing red, re-confirmed)

---
*Phase: 95-failsafe-corpus-paydown*
*Completed: 2026-09-14*
