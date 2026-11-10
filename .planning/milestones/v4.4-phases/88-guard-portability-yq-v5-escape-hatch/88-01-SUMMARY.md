---
phase: 88-guard-portability-yq-v5-escape-hatch
plan: 01
subsystem: testing
tags: [bash, yq, ci-guard, failsafe-binding, portability]

requires:
  - phase: 84-failsafe-binding-it-quarantine
    provides: "D-08 parser preflight (require_parser/require_perl) and the pom/workflow verdict functions the capability probe stands in for"
provides:
  - "require_parser() decides yq usability by capability probe instead of a fixed major-version banner substring"
  - "Real captured evidence (88-VERIFICATION.md) that the suite runs all 33 assertions under a mikefarah v5.0.0 banner and still fails closed on absence and on a wrong-flavour parser"
affects: [89-guard-scope-and-proportionality]

actuals:
  tokens: 3000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Capability probe over a fixed version-banner substring for a shell preflight gate — exercise the exact constructs whose failure mode is a silent wrong answer, pin expected values measured against the installed build, fail closed with an actionable message"

key-files:
  created:
    - .planning/phases/88-guard-portability-yq-v5-escape-hatch/88-VERIFICATION.md
  modified:
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Kept the mikefarah-identity grep (github.com/mikefarah/yq) byte-unchanged and replaced only the fixed 'version v4.' substring match with a capability probe (D-88-01)"
  - "Probed exactly three constructs — xml-to-json attribute parsing, recursive map-node selection, yq -e true/false exit-code semantics — and nothing else, per D-88-02's deliberate trim under CLAUDE.md calibration rule 5"
  - "Added a second, separate fail-closed branch for the probe rather than folding it into the identity FATAL, so each of the three preflight failure modes (absence / wrong tool / wrong capability) keeps its own named message"
  - "Accepted a +16-line, +16-total-repo-line ceiling exceedance (6027 -> 6043) as deliberate per D-88-09/D-88-10, with no funding deletion from any guard suite"
  - "R-88-01 (the probe's own load-bearingness against a lying parser) recorded as an open named residual, not acted on, per the operator's explicit decline during discuss-phase"

requirements-completed: [TEST-15]

coverage:
  - id: D1
    description: "require_parser() replaced its fixed yq major-version banner match with a capability probe over three silent-lie constructs, preserving the identity check and the absence branch's control flow, with every probe failure exiting 1 with an actionable message"
    requirement: "TEST-15"
    verification:
      - kind: unit
        ref: "scripts/__tests__/failsafe-binding.test.sh full run — Results: 33 passed, 0 failed"
        status: pass
      - kind: other
        ref: "PROBE-GATES-OK source-region negative/positive grep gate (no fixed-version literal, no CI conditional, no skip hatch, identity+absence checks intact, >=2 exit 1 paths)"
        status: pass
      - kind: other
        ref: "LINE-BUDGET-OK (function <=55 lines, scripts/__tests__ total <=6045)"
        status: pass
    human_judgment: false
  - id: D2
    description: "88-VERIFICATION.md records four real captured runs (reference, v5.0.0 banner shim, no parser on PATH, kislyuk-style banner shim) proving the widened require_parser() runs its real 33 assertions under a newer major and still fails closed on absence and on a wrong-flavour tool, plus R-88-01 as a named residual"
    requirement: "TEST-15"
    verification:
      - kind: other
        ref: "VERIFICATION-DOC-OK (doc contains >=2 PASSED runs, >=2 33-assertion results, v5.0.0 banner, R-88-01)"
        status: pass
      - kind: other
        ref: "V5-SHIM-GREEN (live rerun under a mktemp v5.0.0-banner shim exits 0)"
        status: pass
      - kind: other
        ref: "NO-PARSER-FAILS-CLOSED (live rerun with no yq on PATH exits non-zero, prints zero Results: lines)"
        status: pass
      - kind: other
        ref: "NO-SHIM-LEAKED (no untracked yq file or scratch directory left in the working tree)"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-09-01
status: complete
---

# Phase 88 Plan 01: Guard Portability — yq v5 Escape Hatch Summary

**`require_parser()` now accepts any mikefarah `yq` that answers three pinned capability probes correctly instead of hard-pinning `version v4.`, proven green under a real mktemp-shimmed v5.0.0 banner and still fail-closed on absence and on a wrong-flavour tool.**

## Performance

- **Duration:** ~25 min
- **Tasks:** 2 completed
- **Files modified:** 1 modified (`failsafe-binding.test.sh`), 1 created (`88-VERIFICATION.md`)

## Accomplishments
- Replaced the `grep -qE 'version v4\.'` banner-substring check in `require_parser()` with a ~15-line inline capability probe covering exactly the three yq constructs whose failure mode is a plausible-but-wrong answer (xml-to-json attribute parsing, recursive map-node selection, `yq -e` true/false exit-code semantics), each compared against a value measured on the installed mikefarah 4.53.6 build.
- Preserved byte-for-byte the mikefarah-identity grep, the absence branch's `command -v yq` control flow, and the preflight call ordering (`require_parser` before `require_perl` before any assertion) — no CI conditional, no skip branch, no environment-variable escape hatch anywhere in the function.
- Re-ran the full 2266-line suite after the edit and reproduced the exact pre-change baseline: `Results: 33 passed, 0 failed`, `self-count OK: failsafe-binding.test.sh — 33 == README`, `=== FAILSAFE-BINDING PASSED ===` — the README-pinned assertion count did not move.
- Built two `mktemp`-based `yq` PATH shims (v5.0.0 mikefarah banner; kislyuk-style non-mikefarah banner) entirely under the session scratchpad, captured four real runs (reference, v5-shim-green, no-parser-fails-closed, kislyuk-fails-closed), and wrote `88-VERIFICATION.md` with the verbatim output — never a hand-written transcript, per the Phase 87 CR-01 lesson.
- Recorded R-88-01 as an explicit named residual: the probe's own ability to reject a parser that *lies* about its answers (as opposed to merely passing on the inputs it happens to be given) is unmeasured, because a fourth adversarial shim was offered and declined during discuss-phase.

## Task Commits

Each task was committed atomically:

1. **Task 1: Replace the version pin in require_parser() with a capability probe, proven end-to-end** - `053aeb8` (feat)
2. **Task 2: Capture the three shim runs and write 88-VERIFICATION.md** - `38af6c4` (docs)

_No plan-metadata commit was made yet — this SUMMARY/STATE/ROADMAP commit follows next._

## Files Created/Modified
- `scripts/__tests__/failsafe-binding.test.sh` - `require_parser()`'s version-pin operand replaced with a capability probe; header comment reworded to describe capability-checking instead of a fixed major pin
- `.planning/phases/88-guard-portability-yq-v5-escape-hatch/88-VERIFICATION.md` - four real captured shim runs plus the R-88-01 named residual

## Decisions Made
- Kept the mikefarah-identity check and absence branch fully intact per D-88-01/D-88-04; only the version-substring operand of the `||` was replaced.
- Trimmed the probe to exactly three constructs per D-88-02 (CLAUDE.md calibration rule 5 — not a checker for the checker); explicitly did not probe `keys`/`sort`/`join`/`flatten`/`contains`, which crash loudly on a semantics change and are already caught by the suite's own assertions.
- Used a second, separate fail-closed `if` block for the probe rather than folding it into the identity branch's FATAL, so the three failure modes (absent tool / wrong tool / wrong capability) each keep a distinctly worded message naming what failed and the recovery.
- Accepted the resulting +16-line total-repo exceedance of CLAUDE.md's 6,027-line ceiling (now 6,043, still under the D-88-09 budget of +18) as deliberate, per D-88-09/D-88-10 — no rule was deleted from any guard suite to fund it, and the cap question itself is deferred to Phase 89.
- R-88-01 recorded as a named residual per the operator's explicit decline of a fourth (adversarial) shim variant during `/gsd-discuss-phase` — not acted on in this phase, reopening requires explicit operator approval under calibration rule 2.

## Deviations from Plan

None — plan executed exactly as written. Both tasks' acceptance criteria and verify gates passed on the first attempt with no fix-attempt cycles needed.

## Issues Encountered

None.

## Named Residuals

**R-88-01 (open, restated per plan's `<output>` instruction):** The capability probe's own load-bearingness against a parser that returns plausible-but-*wrong* answers (as opposed to no parser, or an identifiably different tool) is unmeasured. A fourth shim — a valid mikefarah v5 banner paired with deliberately incorrect probe answers — was offered during `/gsd-discuss-phase` and declined by the operator. Recorded in `88-VERIFICATION.md`'s final section. This is explicitly **not work for this phase or an open task** — reopening it requires the operator's explicit approval under CLAUDE.md's test/guard calibration rule 2 ("one gap-closure round per phase, then stop").

## Verbatim evidence — v5-shim run final three lines (D-88-08 run 1, quoted here per plan's `<output>` instruction so it survives any later rewrite of 88-VERIFICATION.md)

```
Results: 33 passed, 0 failed
  self-count OK: failsafe-binding.test.sh — 33 == README
=== FAILSAFE-BINDING PASSED ===
```

Captured under `PATH` prepended with a `mktemp`-built shim printing
`yq (https://github.com/mikefarah/yq/) version v5.0.0` for `--version` and `exec`-ing the real
installed mikefarah 4.53.6 build for every other invocation. Exit status: `0`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

`require_parser()` no longer hard-pins a fixed yq major version — a future `brew upgrade` or
runner-image refresh to mikefarah v5/v6 will not turn this suite (and therefore both deploy
workflows' `test-scripts` job) into `exit 1` before a single assertion runs, so long as the new
major still answers the three probed constructs correctly. Ready for Plan 02 (the doc sweep
across CLAUDE.md, README.md, both CI workflow comments, STATE.md, and the pending todo) and for
Phase 89's TEST-16/17/18/19 bypass-corpus precision and per-file proportionality work, which R-88-01
and the line-budget exceedance both feed into.

## Self-Check: PASSED

- `scripts/__tests__/failsafe-binding.test.sh` — FOUND (modified, committed `053aeb8`)
- `.planning/phases/88-guard-portability-yq-v5-escape-hatch/88-VERIFICATION.md` — FOUND (created, committed `38af6c4`)
- `git log --oneline --all --grep="88-01"` — 2 matching commits found (`053aeb8`, `38af6c4`)
- Re-ran the plan-level `<verification>` in order: `bash scripts/__tests__/failsafe-binding.test.sh` exits 0 with `Results: 33 passed, 0 failed` / `self-count OK` / `=== FAILSAFE-BINDING PASSED ===`; `bash scripts/__tests__/ci-wiring.test.sh` exits 0 with `Results: 41 passed, 0 failed` (unaffected, as expected — no workflow file edited); `PROBE-GATES-OK` and `LINE-BUDGET-OK` both printed; `VERIFICATION-DOC-OK`, `V5-SHIM-GREEN`, `NO-PARSER-FAILS-CLOSED`, `NO-SHIM-LEAKED` all printed; `git status --porcelain` shows only pre-existing unrelated orchestrator/session artifacts (`.planning/STATE.md` uncommitted timestamp bump, `.gsd/`, `.planning/milestone.lock`) beyond this plan's own two committed files.

---
*Phase: 88-guard-portability-yq-v5-escape-hatch*
*Completed: 2026-09-01*
