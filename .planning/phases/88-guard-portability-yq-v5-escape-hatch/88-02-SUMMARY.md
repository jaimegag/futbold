---
phase: 88-guard-portability-yq-v5-escape-hatch
plan: 02
subsystem: testing
tags: [docs, yq, ci-guard, failsafe-binding, calibration]

requires:
  - phase: 88-guard-portability-yq-v5-escape-hatch
    provides: "88-01's require_parser() capability probe — this plan sweeps every doc claim that probe falsified"
provides:
  - "No live doc in the repo claims the guard suite requires a fixed yq major version"
  - "CLAUDE.md's limitation list is three items long (falsified entry deleted, not rewritten), and calibration rule 3 records this phase's deliberate ceiling exceedance with an explicit hand-off to Phase 89 / TEST-18"
  - "Both CI workflows' test-scripts comment describes the parser by capability, edited as a byte-identical matched pair, step body/name/position untouched"
  - "STATE.md no longer carries the yq version pin as an open gap; the pending todo keeps its Phase 89 scope while losing the section that would have sent Phase 89 to redo this phase's work"
affects: [89-guard-scope-and-proportionality]

actuals:
  tokens: 2900
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Remove, don't rewrite, a falsified claim — delete the stale limitation/gap entry outright and let history live in SUMMARY.md/MILESTONES.md, never leave an edited stub in a list titled 'permanent, not open work items'"

key-files:
  created: []
  modified:
    - CLAUDE.md
    - scripts/__tests__/README.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - .planning/STATE.md
    - .planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md

key-decisions:
  - "Reworded CLAUDE.md §82 and §99 and README.md lines 185/399 to describe the parser by vendor+capability ('a capability-probed mikefarah yq') rather than a pinned major, per D-88-12"
  - "Removed CLAUDE.md limitation item 4 outright and renumbered the list to three items, per D-88-13 — no 'fixed in Phase 88' stub left in a list explicitly titled permanent/not-open-work"
  - "Added a one-line calibration-rule-3 pointer recording the 6,027 -> 6,043 ceiling exceedance and naming Phase 89 / TEST-18 as the successor control, per D-88-10/D-88-11, without restating the R-86-01-a history or changing the 6,027 figure"
  - "README.md line 210 ('wrong-flavour yq is RED in every environment') and line 335 (the perl-alongside-yq sentence) left byte-identical — both already read version-agnostically, no version-number literal to remove"
  - "Reworded the WR-10 residual clause rather than retiring it — it no longer describes a fixed-version pin; restated as R-88-01 (the probe's own load-bearingness against a lying parser, unmeasured per 88-01-SUMMARY), keeping the rest of the round-4 residual list byte-identical"
  - "Edited both CI workflow comments as an identical matched pair, comment text only — step name, run body (psql/pg_dump/yq --version), and steps-sequence position all verified unchanged via a whole-block diff and a normalized step-body comparison"
  - "Deleted STATE.md's 'yq v5 breaks the guard suite everywhere' Open Gaps entry outright (no stub), per D-88-14"
  - "Struck only the pending todo's 'Caution — price this separately and consider doing it FIRST' H2 section; todo stays in pending/ with resolves_phase: 89, Sequencing and Evidence sections untouched, per D-88-15"

requirements-completed: [TEST-15]

coverage:
  - id: D1
    description: "CLAUDE.md sweep: version-agnostic wording at two sites, limitation item 4 deleted and list renumbered to three, calibration rule 3 gets a Phase 89/TEST-18 hand-off pointer"
    requirement: "TEST-15"
    verification:
      - kind: other
        ref: "CLAUDE-SWEEP-OK (negative-grep on fixed-version literal and removed headline clause; exactly 3 numbered limitation items and 0 fourth; rule-3 paragraph names Phase 89 or TEST-18 and still carries 6,027)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh — exit 0, all cited paths resolve"
        status: pass
    human_judgment: false
  - id: D2
    description: "scripts/__tests__/README.md sweep: two fixed-version sites reworded, WR-10 residual clause reworded (not retired), lines 210/335 verified version-agnostic and left byte-identical, assertion figure (33) untouched"
    requirement: "TEST-15"
    verification:
      - kind: other
        ref: "README-SWEEP-OK (0 fixed-version literals, 0 'major-version pin (WR-10)' string, exactly one 33-assertion figure in the failsafe-binding subsection)"
        status: pass
      - kind: unit
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 33 passed, 0 failed; self-count OK: failsafe-binding.test.sh — 33 == README; === FAILSAFE-BINDING PASSED ==="
        status: pass
    human_judgment: false
  - id: D3
    description: "Both CI workflow comments swept as a byte-identical matched pair (comment text only); STATE.md's carried-forward yq gap deleted outright; pending todo's Caution section struck while resolves_phase/Sequencing/Evidence stay intact"
    requirement: "TEST-15"
    verification:
      - kind: other
        ref: "WORKFLOW-PAIR-IDENTICAL (diff of the shared awk range between ci-cloudrun.yml and ci-railway.yml empty) and normalized step-body comparison (name/run body/order unchanged in both files)"
        status: pass
      - kind: unit
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — exit 0, === FAILSAFE-BINDING PASSED ==="
        status: pass
      - kind: unit
        ref: "bash scripts/__tests__/ci-wiring.test.sh — Results: 41 passed, 0 failed, self-count OK: ci-wiring.test.sh — 41 == README"
        status: pass
      - kind: other
        ref: "STATE-TODO-OK (STATE.md gap entry gone, todo file present in pending/ with resolves_phase: 89, one Sequencing, one Evidence, zero struck-heading occurrences)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh — exit 0, all cited paths resolve"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-09-01
status: complete
---

# Phase 88 Plan 02: Guard Portability Doc Sweep Summary

**Every live doc claim that 88-01's capability-probe widening falsified — two CLAUDE.md sections, five README.md mentions, both CI workflow comments (matched pair), a STATE.md carried-forward gap, and a pending todo's sequencing section — now describes the parser by capability instead of a pinned `yq` v4 major, with all three affected guard suites still green.**

## Performance

- **Duration:** ~20 min
- **Tasks:** 3 completed
- **Files modified:** 6 (CLAUDE.md, scripts/__tests__/README.md, .github/workflows/ci-cloudrun.yml, .github/workflows/ci-railway.yml, .planning/STATE.md, .planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md)

## Accomplishments
- Reworded CLAUDE.md's TEST-08 guard intro (§82) and Prerequisites bullet (§99) from "mikefarah `yq` v4" to "a capability-probed mikefarah `yq`"; deleted limitation item 4 ("`yq` v5 would break this suite everywhere") outright and renumbered the "permanent, not open work items" list to three entries; added a one-line calibration-rule-3 pointer recording the 6,027 -> 6,043 ceiling exceedance and naming Phase 89 / TEST-18 as the control's successor.
- Swept all five parser mentions in `scripts/__tests__/README.md`: the two fixed-version sites (lines 185, 399) reworded to capability language; the WR-10 residual clause reworded to describe the actual open residual (R-88-01, the probe's own unmeasured load-bearingness against a lying parser) instead of a now-false "hard major-version pin" claim; lines 210 and 335 verified already version-agnostic and left byte-identical.
- Edited both CI workflows' `test-scripts` comment block as an identical matched pair — only the "with mikefarah yq v4" phrase became "with a capability-probed mikefarah yq"; the `Verify psql, pg_dump and yq are on PATH` step's name, three-line run body, and position in the steps sequence are unchanged, confirmed via a whole-block diff between the two files plus a normalized step-body comparison.
- Deleted STATE.md's top "Open Gaps Carried Forward" entry ("`yq` v5 breaks the guard suite everywhere") outright, and struck the pending todo's "Caution — price this separately and consider doing it FIRST" section while leaving the todo in `pending/` with `resolves_phase: 89` and its Sequencing/Evidence sections untouched.
- Reconfirmed `failsafe-binding.test.sh` (33/33, self-count OK against the untouched README figure), `ci-wiring.test.sh` (41/41), and `doc-links.test.sh` (6/6, all 73 checkable cited paths resolve) all green after every edit.

## Task Commits

Each task was committed atomically:

1. **Task 1: Sweep CLAUDE.md — version wording, limitation item removal, calibration pointer** - `049fd6c` (docs)
2. **Task 2: Sweep the five parser mentions in scripts/__tests__/README.md** - `2a2f7bb` (docs)
3. **Task 3: Sweep both workflow comments as a matched pair, clear the STATE.md gap, strike the todo section** - `ac4112e` (docs)

**Plan metadata:** committed alongside this SUMMARY per the standard close-out flow.

## Files Created/Modified
- `CLAUDE.md` - version-agnostic parser wording at two sites, falsified limitation item 4 deleted (list now 3 items), calibration rule 3 gets a Phase 89/TEST-18 hand-off pointer
- `scripts/__tests__/README.md` - two fixed-version sites reworded, WR-10 residual clause reworded to R-88-01, assertion figure (33) untouched
- `.github/workflows/ci-cloudrun.yml` - comment above the parser-verification step reworded (matched pair, comment text only)
- `.github/workflows/ci-railway.yml` - identical comment edit, verified byte-identical to ci-cloudrun.yml
- `.planning/STATE.md` - top "Open Gaps Carried Forward" entry (yq version pin) deleted outright
- `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` - "Caution — price this separately and consider doing it FIRST" H2 section struck; file stays pending with resolves_phase: 89

## Decisions Made

**README.md lines 210 and 335 — explicit decision recorded per the plan's `<output>` instruction:**
- **Line 210** ("...an absent or wrong-flavour `yq` is RED in every environment") — verified already version-agnostic (no version-number literal). Left byte-identical.
- **Line 335** ("`literal_replace()`... requires **perl** on `PATH`, alongside `yq`...") — verified already version-agnostic (names no version). Left byte-identical.

**WR-10 clause — reworded, not retired.** The clause originally read "`require_parser()` hard `yq` major-version pin (WR-10)", which became false once 88-01 shipped the capability probe. Rather than deleting it from the round-4 residual list, it was reworded to describe the residual that actually remains open: the probe's capability checks reject an absent or differently-named `yq`, but nothing proves they reject a mikefarah-shaped tool that returns *plausible-but-wrong* answers to the probe's own three queries — this is exactly R-88-01, the named residual 88-01-SUMMARY.md recorded and the operator explicitly declined to close in this phase. Retiring the clause entirely would have silently dropped that open thread from the README's residual list; rewording keeps it discoverable while making the claim accurate. The rest of the round-4 residual list (WR-07, the self-discipline structural half, IN-01/IN-02, the `$GITHUB_ENV` write, the cascade surface) is byte-identical.

## Deviations from Plan

None - plan executed exactly as written. All three tasks' acceptance criteria and verify gates passed on the first attempt with no fix-attempt cycles needed.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Every live doc surface now agrees with 88-01's shipped behavior: no reader-facing claim asserts the guard suite requires a fixed `yq` major version, and the pending todo Phase 89 will read carries no stale instruction to redo work this phase already shipped. Phase 89 (TEST-16/17/18/19 — bypass-corpus precision, per-file proportionality replacing the global 6,027/6,043 ceiling, and NR-87-01) can proceed with an accurate CLAUDE.md, README.md, and todo as its starting context. This closes Phase 88 (TEST-15) — both plans complete, guard suites green.

## Self-Check: PASSED

- `CLAUDE.md` — FOUND (modified, committed `049fd6c`)
- `scripts/__tests__/README.md` — FOUND (modified, committed `2a2f7bb`)
- `.github/workflows/ci-cloudrun.yml` — FOUND (modified, committed `ac4112e`)
- `.github/workflows/ci-railway.yml` — FOUND (modified, committed `ac4112e`)
- `.planning/STATE.md` — FOUND (modified, committed `ac4112e`)
- `.planning/todos/pending/2026-08-31-failsafe-guard-outgrew-what-it-guards.md` — FOUND (still in pending/, modified, committed `ac4112e`)
- `git log --oneline --all --grep="88-02"` — 3 matching commits found (`049fd6c`, `2a2f7bb`, `ac4112e`)
- Re-ran the plan-level `<verification>` in order: `bash scripts/__tests__/failsafe-binding.test.sh` exits 0 with `Results: 33 passed, 0 failed` / `self-count OK: failsafe-binding.test.sh — 33 == README` / `=== FAILSAFE-BINDING PASSED ===`; `bash scripts/__tests__/ci-wiring.test.sh` exits 0 with `Results: 41 passed, 0 failed` / `self-count OK: ci-wiring.test.sh — 41 == README`; `bash scripts/__tests__/doc-links.test.sh` exits 0 with `Results: 6 passed, 0 failed` / `=== DOC-LINKS PASSED ===`; all four sweep gates (`CLAUDE-SWEEP-OK`, `README-SWEEP-OK`, `WORKFLOW-PAIR-IDENTICAL`, `STATE-TODO-OK`) printed; `git diff --name-only d2d4a9f HEAD` lists exactly the six `files_modified` from plan frontmatter, nothing else.

---
*Phase: 88-guard-portability-yq-v5-escape-hatch*
*Completed: 2026-09-01*
