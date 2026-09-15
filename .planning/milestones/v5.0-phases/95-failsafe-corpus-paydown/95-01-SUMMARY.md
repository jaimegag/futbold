---
phase: 95-failsafe-corpus-paydown
plan: 01
subsystem: testing
tags: [bash, corpus, table-driven, failsafe-binding, tdd-adjacent-guard]

# Dependency graph
requires: []
provides:
  - "corpus_split_record / corpus_table_preflight / payload_expand / apply_table_mutation — the
    generic table-driven engine in scripts/__tests__/failsafe-binding.test.sh, proven end-to-end
    on a 3-id thin slice"
  - "A D-12 before/after offender-and-fixture capture instrument (local/95-offender-capture/,
    gitignored) that plan 02 must re-run to prove its own bulk conversion changed no verdict"
  - "The D-11 pre-phase baseline measurement (local/95-offender-capture/measurements-before.txt)"
affects: ["95-02", "95-03"]

# Actuals (#2632)
actuals:
  tokens: 11150
  tasks: 3
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Delimited-record corpus table (id│subject│op│anchor│anchor2│payload│expected), split with
      bash parameter expansion — never IFS read (D-03 locale hazard)"
    - "corpus_table_preflight: fail-loud well-formedness gate with zero assert_ calls, run once
      before either driver loop"
    - "apply_table_mutation: generic op dispatcher composing existing primitives
      (line_containing/indent_of/literal_replace), same discipline as the hand-written appliers"
    - "@INDENT@/@NL@ payload sentinels expanded against the anchor line's own indent"
    - "declare -f branch in the D-12 capture script to support both pre- and post-refactor corpus
      array shapes with one unmodified script"

key-files:
  created:
    - local/95-offender-capture/capture-offenders.sh (gitignored)
    - local/95-offender-capture/baseline-suite.sh (gitignored)
    - local/95-offender-capture/measurements-before.txt (gitignored)
    - local/95-offender-capture/before/ (gitignored)
    - local/95-offender-capture/after/ (gitignored)
  modified:
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Task 1's D-07 one-way gate was answered 'proceed' by the developer before this continuation
    started; recorded here as the resolved checkpoint, not re-asked."
  - "Recovered task ordering: a prior executor pass in this same continuation had already applied
    task 3's edits to the tracked file before task 2's baseline capture ran. Recovered by
    extracting the true pre-phase content from git HEAD (untouched, since nothing had been
    committed), building the D-12 instrument and D-11 baseline against that extracted baseline,
    then re-applying the task 3 edits for the 'after' capture — the byte-identical-diff and
    baseline-figure guarantees the plan requires are unaffected by this ordering recovery."
  - "The D-12 capture instrument normalises the fixture's own absolute path out of each captured
    OFFENDER line (sed strip of the FIXTURES_DIR prefix) before diffing before/ against after/ —
    without this the diff would show a spurious difference on every offender line purely because
    before/ and after/ live in different directories, even when the verdict text itself is
    identical."
  - "mktemp portability: BSD/macOS mktemp does not substitute a run of X's followed by a suffix
    (e.g. 'foo-XXXXXX.sh' is returned LITERALLY, un-randomized) — the capture script's cut-copy
    template drops the .sh suffix to get real randomization; documented in a comment so it is not
    re-broken."
  - "The scaffold op value for the 39 not-yet-converted ids is spelled 'legacy' (not 'bespoke') —
    plan 02 removes it entirely and introduces the real 'bespoke' op alongside before-line/
    replace-in-line/delete-line."

patterns-established:
  - "Generic table op dispatch composes the SAME low-level primitives the hand-written branches
    already used — verified by a literal byte-diff of the mutation output against the old branch
    logic, not by re-reading the code."

requirements-completed: [TEST-20]

coverage:
  - id: D1
    description: "D-07 one-way gate confirmed by the developer ('proceed') before any edit"
    verification:
      - kind: other
        ref: "checkpoint response recorded in continuation_state; git status --porcelain -- scripts/ was clean at handoff"
        status: pass
    human_judgment: false
  - id: D2
    description: "D-12 capture instrument built; before-capture is provably non-vacuous (42 offender files, 43 fixture files, 26 non-empty OFFENDER lines, all healthy files show SUMMARY offenders=0)"
    verification:
      - kind: other
        ref: "bash local/95-offender-capture/capture-offenders.sh before && ls .../before/offenders | wc -l -> 42; ls .../before/fixtures | wc -l -> 43"
        status: pass
    human_judgment: false
  - id: D3
    description: "D-11 baseline recorded with text anchors, no target figure (513 / 203 / 130 / 2136)"
    verification:
      - kind: other
        ref: "local/95-offender-capture/measurements-before.txt (gitignored, re-derived independently and matched the plan's stated pre-phase figures exactly)"
        status: pass
    human_judgment: false
  - id: D4
    description: "3 ids (pom-skip-hatch, wf-deploy-if-always, healthy-wf-deploy-container) run end-to-end through the record, corpus_split_record, corpus_table_preflight, apply_table_mutation, and the exact-set offender comparison; suite green at exactly 31 assertions"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh -> Results: 31 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D5
    description: "Three verdict functions and the D-03 ledger fixture harness are byte-identical to the pre-phase baseline; D-12 before/after capture diffs clean"
    verification:
      - kind: other
        ref: "diff of pom_binding_offenders/workflow_gate_offenders/ledger_offenders bodies against baseline-suite.sh -> D07-IDENTICAL; ledger region diff -> D06-UNTOUCHED; diff -r before after -> D12-CLEAN"
        status: pass
    human_judgment: false
  - id: D6
    description: "No bash-4-only construct introduced; record split is parameter-expansion based, not IFS-based; suite stays green under LC_ALL=C both before and after"
    verification:
      - kind: other
        ref: "grep -c 'declare -A|mapfile|readarray' -> 0; grep IFS lines contain no │; LC_ALL=C run before and after both exit 0, Results: 31 passed, 0 failed"
        status: pass
    human_judgment: false

duration: 55min
completed: 2026-09-14
status: complete
---

# Phase 95 Plan 01: Instrument the paydown, prove the table-driven mechanism on 3 ids Summary

**Built the D-12 before/after offender capture and D-11 baseline instruments, then routed
`pom-skip-hatch`, `wf-deploy-if-always`, and `healthy-wf-deploy-container` end-to-end through a
new delimited-record table, a locale-safe parameter-expansion splitter, a fail-loud preflight, and
a generic `apply_table_mutation` — with the other 39 ids untouched, the three verdict functions
byte-identical to baseline, and the suite still green at exactly 31 assertions.**

## Performance

- **Duration:** 55 min
- **Started:** 2026-09-14T17:40:00Z (approx, continuation)
- **Completed:** 2026-09-14T18:35:00Z (approx)
- **Tasks:** 3 (1 checkpoint, 2 auto/tracer)
- **Files modified:** 1 tracked (`scripts/__tests__/failsafe-binding.test.sh`); 5 gitignored
  artifacts under `local/95-offender-capture/`

## Accomplishments

- Collapsed `bypass_subject()`, `healthy_subject()`, and `expected_offenders()` (three parallel
  case-dispatch functions, D-02) into one delimited-record lookup per corpus id, with a single
  fail-loudly path (`corpus_split_record`'s exit 2) replacing their three separate `FATAL`
  defaults (WR-01).
- Added `corpus_split_record`, `corpus_table_preflight`, `payload_expand`, and
  `apply_table_mutation` — proven locale-safe under both the default locale and `LC_ALL=C`
  (measured directly: `IFS='│' read` silently mis-splits under `LC_ALL=C`; parameter expansion
  does not).
- Converted exactly 3 ids to the generic `after-line` op — `pom-skip-hatch`, `wf-deploy-if-always`
  (the payload carrying `${{ always() }}`, proving the single-quoting-by-default rule), and
  `healthy-wf-deploy-container` — and verified byte-for-byte that the generic path produces
  identical mutation output to the hand-written branches it replaces.
- Built and ran the D-12 capture instrument twice (before/after), proving the fixture bytes and
  offender output for all 42 corpus ids are unchanged by the refactor.
- Recorded the D-11 baseline (`local/95-offender-capture/measurements-before.txt`, gitignored) —
  independently re-derived and confirmed to match the plan's stated pre-phase figures exactly.

## Task Commits

1. **Task 1: D-07 one-way gate** — no commit (checkpoint; resolved "proceed" by the developer
   before this continuation started, per the handoff)
2. **Task 2: D-12 capture instrument + D-11 baseline** — no tracked commit; all artifacts live
   under gitignored `local/95-offender-capture/` by design (D-12's "never in the repository
   working tree" prohibition)
3. **Task 3: Tracer — 3-id thin slice through the table-driven mechanism** - `83974f3` (refactor)

**Plan metadata:** this SUMMARY commit (below)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — added `corpus_split_record`,
  `corpus_table_preflight`, `payload_expand`, `apply_table_mutation`; collapsed
  `bypass_subject()`/`healthy_subject()`/`expected_offenders()` into per-record fields; converted
  `BYPASS_CORPUS`/`HEALTHY_CORPUS` from bare-id arrays to delimited-record arrays; removed 3
  branches from `apply_bypass_mutation()`/`apply_healthy_mutation()` (now handled by the generic
  path); rewrote both driver loops to split records and dispatch on the record's own `op` field.
  Net +46 lines in this plan (2136 → 2182) — expected: this plan adds substantial new
  documentation and generic-engine code while removing only 3 small branches; the real shrinkage
  is plan 02's bulk conversion of the remaining 39 ids and removal of the `legacy` scaffold.
- `local/95-offender-capture/capture-offenders.sh` (gitignored) — the D-12 capture instrument,
  branches on `declare -f bypass_subject` to support both the pre- and post-refactor corpus array
  shapes with one unmodified script.
- `local/95-offender-capture/baseline-suite.sh` (gitignored) — byte-identical copy of the suite as
  it stood at the start of this phase (extracted from git HEAD, commit `0c733e2`).
- `local/95-offender-capture/measurements-before.txt` (gitignored) — the D-11 baseline.
- `local/95-offender-capture/{before,after}/` (gitignored) — the D-12 capture output; `diff -r`
  between them is empty.

## D-11 Baseline (re-derived independently, matches plan's stated pre-phase figures exactly)

| Region | Anchors | Lines |
|---|---|---|
| helpers-plus-appliers | `line_containing`'s header comment through `apply_healthy_mutation`'s closing brace | 513 |
| corpus declaration | the 84-11 corpus banner through the line before `BYPASS_CORPUS_SIZE=` | 203 |
| corpus drivers | `BYPASS_CORPUS_SIZE=` through the line before `# No silent-skip escape hatch` | 130 |
| file total | — | 2136 |

## LC_ALL=C Verdict (D-03 hazard check)

| Run | Default locale | LC_ALL=C |
|---|---|---|
| Before (pre-phase file) | exit 0, Results: 31 passed, 0 failed | exit 0, Results: 31 passed, 0 failed |
| After (post-tracer file) | exit 0, Results: 31 passed, 0 failed | exit 0, Results: 31 passed, 0 failed |

Both green in both locales. The pre-phase suite had no IFS-based multi-byte split to begin with
(plain `case` dispatch on whole id strings), so there was no pre-existing LC_ALL=C hazard to
record as a named residual — the hazard D-03's parameter-expansion design closes is one the
refactor itself would have introduced had it used `IFS read` instead of parameter expansion.

## D-12 Capture Counts

| Label | Offender files | Fixture files |
|---|---|---|
| before | 42 | 43 |
| after | 42 | 43 |

`diff -r local/95-offender-capture/before local/95-offender-capture/after` — empty (D12-CLEAN).
26 bypass offender files contain a non-empty `OFFENDER` line; all 16 healthy offender files
contain `SUMMARY offenders=0` — the capture is provably non-vacuous, not 42 empty files that would
diff clean against anything.

## Verdict Function Body Line Counts (D-07, byte-identical to baseline)

| Function | Lines | Byte-identical to baseline? |
|---|---|---|
| `pom_binding_offenders` | 197 | Yes |
| `workflow_gate_offenders` | 392 | Yes |
| `ledger_offenders` | 37 | Yes |

Matches exactly the figures echoed in the Task 1 checkpoint (197/392/37) — no drift.

## Decisions Made

- **D-07 gate resolution:** the developer answered "proceed" (recorded in the continuation
  handoff, not re-asked here).
- **Task-order recovery:** a prior pass in this continuation had already applied task 3's edits to
  the tracked file before task 2's instrument/baseline work ran. Recovered by pulling the true
  pre-phase content from git HEAD (nothing had been committed yet, so HEAD was still exactly the
  pre-phase state), building the D-12/D-11 artifacts against that extracted baseline with the
  tracked file temporarily restored to it, then re-applying the task 3 edits for the "after"
  capture. All of the plan's actual guarantees (byte-identical baseline, byte-identical D-12 diff,
  independently re-derived D-11 figures matching the plan's stated numbers) are intact under this
  recovery — see "Deviations from Plan" below for the full account.
- **Capture-script offender-path normalization:** without stripping the fixture's own absolute
  path out of each `OFFENDER` line before diffing, `before/` vs `after/` would always show a
  spurious difference (different parent directory) even when the verdict text was identical. Fixed
  by piping through a `sed` normalizer before writing each offender file.
- **mktemp portability fix:** BSD/macOS `mktemp` does not randomize a template ending in
  `XXXXXX.sh` (a suffix after the X's) — it returns the literal, un-substituted path. The capture
  script's cut-copy template drops the `.sh` suffix.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Task execution order recovered after task 3 was applied ahead of task 2**
- **Found during:** Start of this continuation (before any new work)
- **Issue:** A prior pass in this same continuation had already modified
  `scripts/__tests__/failsafe-binding.test.sh` with task 3's edits directly, before task 2's D-12
  capture instrument and D-11 baseline had been built. This risked task 2's "before" capture and
  baseline being taken against an already-mutated file, which would silently invalidate the whole
  point of D-12's before/after proof.
- **Fix:** Confirmed via `git status`/`git diff --stat` that nothing had been committed — the
  edited content existed only in the working tree. Extracted the true pre-phase content via
  `git show HEAD:scripts/__tests__/failsafe-binding.test.sh` (byte-identical to the state at the
  D-07 checkpoint), saved it as `local/95-offender-capture/baseline-suite.sh`, temporarily
  restored it to the tracked path, ran the full suite and the `LC_ALL=C` variant against it
  (both green — this is task 2's own `<verify>` requirement, satisfied retroactively but
  correctly), built and ran the "before" capture against it, then re-applied the saved task-3-
  edited content and ran the "after" capture. The resulting before/after diff is empty and the
  D-11 baseline figures independently match the plan's stated pre-phase numbers exactly, so the
  recovery produced the same guarantees the plan's stated task order would have.
- **Files modified:** none beyond what tasks 2 and 3 already touch
- **Verification:** `diff -r local/95-offender-capture/before local/95-offender-capture/after` —
  empty; `local/95-offender-capture/baseline-suite.sh` diffs empty against `git show HEAD:...`
- **Committed in:** N/A (recovery, no separate commit; task 3's commit `83974f3` is the only
  tracked-file change)

**2. [Rule 1 - Bug] capture-offenders.sh: SCRIPT_DIR mis-resolution when cut-copy lives under /tmp**
- **Found during:** Task 2 (first capture-offenders.sh run)
- **Issue:** The suite computes its own `SCRIPT_DIR`/`REPO_ROOT` from `${BASH_SOURCE[0]}` at
  source time. Placing the cut copy under `/tmp` made the sourced copy try to find `_helpers.sh`
  next to itself in `/tmp`, failing immediately.
- **Fix:** The cut copy is now created alongside the live suite (`scripts/__tests__/`), a
  dotfile-prefixed mktemp name, removed via trap/explicit `rm` — never committed, confirmed absent
  from `git status` after every run.
- **Files modified:** `local/95-offender-capture/capture-offenders.sh` (gitignored)
- **Verification:** capture runs succeed; `git status --porcelain -- scripts/` clean after every
  run.

**3. [Rule 1 - Bug] capture-offenders.sh: BSD mktemp does not substitute `XXXXXX.sh`**
- **Found during:** Task 2 (second capture-offenders.sh run)
- **Issue:** `mktemp "path-XXXXXX.sh"` on macOS returns the literal, un-randomized path (a
  trailing suffix after the X's defeats BSD mktemp's substitution) rather than erroring — this
  left a real stray file named literally `.gsd-capture-cut-XXXXXX.sh` beside the tracked suite.
- **Fix:** Dropped the `.sh` suffix from the mktemp template (sourcing does not require an
  extension); documented the portability hazard in a comment so it is not reintroduced.
- **Files modified:** `local/95-offender-capture/capture-offenders.sh` (gitignored)
- **Verification:** re-ran the capture; `git status --porcelain -- scripts/` clean, no stray file.

**4. [Rule 1 - Bug] capture-offenders.sh: trap collision silently dropped cut-copy cleanup**
- **Found during:** Task 2 (second capture-offenders.sh run)
- **Issue:** The sourced suite registers its own `trap '...' EXIT` above the cut line — a second
  `trap ... EXIT` silently replaces the first (the suite's own documented behavior), so the
  capture script's own `trap cleanup_cut_copy EXIT` set before sourcing stopped firing once
  sourcing reached that line, leaving the cut copy on disk.
- **Fix:** Added an explicit `cleanup_cut_copy` call immediately after the `source` line for the
  mainline path, keeping the pre-source trap as a safety net for an early exit that never reaches
  the trap-registration line inside the sourced copy.
- **Files modified:** `local/95-offender-capture/capture-offenders.sh` (gitignored)
- **Verification:** re-ran the capture twice in a row; no stray cut-copy file left either time.

**5. [Rule 1 - Bug] capture-offenders.sh: embedded fixture path made the D-12 diff spuriously non-clean**
- **Found during:** Task 3 (first D-12 before/after diff)
- **Issue:** `pom_binding_offenders`/`workflow_gate_offenders` echo the fixture's own path argument
  inside each `OFFENDER` message. Since `before/fixtures/` and `after/fixtures/` are different
  directories by construction, every offender line differed on that embedded path alone even
  though the verdict text was otherwise identical — `diff -r before after` would never be clean.
- **Fix:** Added a `normalize_offender_paths` sed filter (strips the `FIXTURES_DIR/` prefix) piped
  into every offender-capture call site before writing the offender file.
- **Files modified:** `local/95-offender-capture/capture-offenders.sh` (gitignored)
- **Verification:** `diff -r local/95-offender-capture/before local/95-offender-capture/after` —
  empty (D12-CLEAN).

**6. [Rule 1 - Bug] IFS-hazard comment accidentally matched its own literal-content grep guard**
- **Found during:** Task 3 (IFS check acceptance criterion)
- **Issue:** `corpus_split_record`'s own header comment, describing the measured `IFS='│' read`
  hazard in prose, literally contained the string `IFS='│'` — which is exactly what the acceptance
  criterion's `grep -n 'IFS='` check (looking for any IFS line containing the delimiter) would
  flag, a false positive against a comment rather than real code.
- **Fix:** Reworded the comment to describe the hazard without writing the literal
  `IFS='<delimiter>'` assignment syntax.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** `grep -n 'IFS=' scripts/__tests__/failsafe-binding.test.sh | grep '│'` —
  empty.

---

**Total deviations:** 6 auto-fixed (1 Rule 3 — task-order recovery; 5 Rule 1 — bugs, all confined
to the gitignored capture instrument except the IFS-comment wording fix).
**Impact on plan:** None of the deviations touched the plan's scope, the converted-id set, or the
verdict functions. All were necessary to deliver the D-11/D-12 proofs the plan requires; no scope
creep.

## Issues Encountered

None beyond the deviations documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- The generic `apply_table_mutation` engine (`after-line` op) is proven end-to-end on 3 ids of one
  op family, with byte-identical mutation output confirmed against the hand-written branches it
  replaces.
- `corpus_split_record`, `corpus_table_preflight`, and `payload_expand` are ready for plan 02 to
  extend with the remaining three ops (`before-line`, `replace-in-line`, `delete-line`) and the
  bespoke merge.
- The D-12 capture instrument (`local/95-offender-capture/capture-offenders.sh`) is reusable
  as-is for plan 02 — it already branches on `declare -f bypass_subject`, so once plan 02 removes
  that function entirely the instrument will automatically take the post-refactor path on both its
  before- and after-runs within that plan.
- `local/95-offender-capture/baseline-suite.sh` and `measurements-before.txt` are the D-07/D-11
  reference artifacts plan 02 must diff and delta against; both survive on disk (gitignored, never
  committed) for the next session.
- No blockers.

## Self-Check: PASSED

- `local/95-offender-capture/capture-offenders.sh` — FOUND
- `local/95-offender-capture/baseline-suite.sh` — FOUND
- `local/95-offender-capture/measurements-before.txt` — FOUND
- `local/95-offender-capture/before/offenders/` (42 files) — FOUND
- `local/95-offender-capture/after/offenders/` (42 files) — FOUND
- Commit `83974f3` — FOUND in `git log --oneline`
- `bash scripts/__tests__/failsafe-binding.test.sh` — Results: 31 passed, 0 failed (re-confirmed)

---
*Phase: 95-failsafe-corpus-paydown*
*Completed: 2026-09-14*
