---
phase: 89-guard-right-sizing-corpus-precision-proportionality
plan: 03
subsystem: testing
tags: [documentation, calibration-rules, ci-guard, requirements-traceability]

requires:
  - phase: 89-guard-right-sizing-corpus-precision-proportionality (plan 01)
    provides: "the measured post-reduction failsafe-binding.test.sh line count and exact-set
      assertion this plan's rewritten CLAUDE.md rule cites"
  - phase: 89-guard-right-sizing-corpus-precision-proportionality (plan 02)
    provides: "the corpus reduction (48 -> 26 ids), the D-89-19 [self] D-08 deletion, and the
      2,134-line post-reduction failsafe-binding.test.sh this plan's doc sweep describes"
provides:
  - "CLAUDE.md calibration rule 3 rewritten as per-suite proportionality carrying no number
    (D-89-11/D-89-12), naming failsafe-binding.test.sh by name as the one plainly
    disproportionate suite with its reason and paydown direction (D-89-13), with both
    operator-approved exceedance narratives removed outright (D-89-14)"
  - "CLAUDE.md's TEST-08-guard section swept of the two claims Plan 02 falsified: the hardcoded
    corpus id counts, and the paragraph describing the deleted [self] D-08 assertion"
  - "STATE.md, MILESTONES.md and PROJECT.md reconciled against the rewritten rule and against
    NR-87-01's actual (already-closed) status"
  - "TEST-19 closed: REQUIREMENTS.md's Status cell reads exactly Complete, with the nuance in a
    new footnote beneath the unchanged three-column table"
affects: []

actuals:
  tokens: 6069
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Doc-only reconciliation gated by re-derived facts, not copied figures: every line count
      written in this plan (CLAUDE.md's 2,134, ImportHistoryTable's 53/54) was re-run with
      wc -l at verification time rather than trusted from any source document, per D-89-16."

key-files:
  modified:
    - CLAUDE.md
    - .planning/STATE.md
    - .planning/MILESTONES.md
    - .planning/PROJECT.md
    - .planning/REQUIREMENTS.md

key-decisions:
  - "Rewrote calibration rule 3 to name failsafe-binding.test.sh directly (2,134 lines,
    re-derived) with no ratio threshold, per D-89-11/D-89-12/D-89-13 — a threshold would exempt
    the one file most needing discipline on day one (any figure loose enough for
    confirm-target.test.sh reds failsafe-binding.test.sh immediately)."
  - "Removed both operator-approved exceedance narratives (R-86-01-a +8, Phase 88 +16) outright
    rather than rewriting them in place, per D-89-14 and the D-88-13 precedent — both existed
    only to explain a global number that no longer exists."
  - "Iterated CLAUDE.md's wording several times to satisfy the plan's own CLAUDE-NET-SHRINK-OK
    verify gate (net line count must decrease) while still covering every must_have — final net
    delta is 503 -> 502 lines."
  - "[Deviation] Task 1's literal verify command `grep -c 'Do not trust' CLAUDE.md == 0` is
    over-broad: it also matches an unrelated pre-existing sentence ('Do not trust that message')
    in the unrelated 'Phase completion is NOT automatic' section (~line 188), which this plan
    never touches. Verified the actual intent — the D-08-specific paragraph and its exact phrase
    'Do not trust the `[self] D-08`' — is gone via targeted greps instead of editing unrelated
    content to satisfy an imprecise literal match. Recorded to .planning/WINDOWS.md
    (kind: deviation) rather than silently accepted."
  - "STATE.md's NR-87-01 bullet was removed entirely from 'Open Gaps Carried Forward' (not
    reworded in place) since it is no longer an open gap; MILESTONES.md and PROJECT.md's
    occurrences were reworded to CLOSED with the historical figure preserved, since those
    sections are (partly) historical record of what was true at v4.3 close."
  - "REQUIREMENTS.md TEST-19 Status cell set via the gsd-tools `requirements mark-complete` CLI
    (not hand-edited) to guarantee exact schema/gate compliance; the nuance (already satisfied
    before this phase, by 87-02's own fix) lives in a new footnote beneath the table, next to the
    existing Status-column-is-a-parsed-enum note."

requirements-completed: [TEST-18, TEST-19]

coverage:
  - id: D1
    description: "CLAUDE.md calibration rule 3 rewritten as per-suite proportionality with no
      number, naming failsafe-binding.test.sh by name with reason and paydown direction; both
      exceedance narratives removed; TEST-08-guard section swept of the two Plan-02-falsified
      claims"
    requirement: "TEST-18"
    verification:
      - kind: other
        ref: "RULE3-REWRITTEN-OK structural check (no 6,0xx/6,1xx/4,451 figures, no 'exceedance',
          names failsafe-binding.test.sh)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh (Results: 6 passed, 0 failed; self-count
          OK)"
        status: pass
      - kind: other
        ref: "wc -l CLAUDE.md: 502, strictly less than the pre-plan 503 (CLAUDE-NET-SHRINK-OK)"
        status: pass
    human_judgment: false
  - id: D2
    description: "STATE.md, MILESTONES.md and PROJECT.md swept of every live assertion of the
      retired global scripts/__tests__/ line ceiling; historical narration (what was true at
      v4.3 close) preserved and explicitly distinguished from forward-looking claims"
    requirement: "TEST-18"
    verification:
      - kind: other
        ref: "STATE-CEILING-SWEPT / PLANNING-CEILING-SWEPT structural checks"
        status: pass
      - kind: other
        ref: "node gsd-tools.cjs query progress (exit 0, no table-parsing warning)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh (Results: 6 passed, 0 failed)"
        status: pass
    human_judgment: false
  - id: D3
    description: "TEST-19 closed: both ImportHistoryTable line counts re-derived with wc -l
      (53 < 54); the four stale NR-87-01-open surfaces reconciled; REQUIREMENTS.md's TEST-19
      checkbox checked and Status cell set to exactly Complete with nuance in a footnote"
    requirement: "TEST-19"
    verification:
      - kind: other
        ref: "wc -l frontend/src/features/import/ImportHistoryTable.test.tsx (53) <
          ImportHistoryTable.tsx (54) — NR8701-MARGIN-OK"
        status: pass
      - kind: other
        ref: "NR8701-SWEPT structural check (zero 'NR-87-01 (open' / '70 lines guarding' matches
          across STATE.md, MILESTONES.md, PROJECT.md)"
        status: pass
      - kind: other
        ref: "REQ-ROW-EXACT structural check (Status cell exactly 'Complete', checkbox checked,
          header unchanged)"
        status: pass
      - kind: other
        ref: "git diff --name-only -- frontend/ is empty (NO-FRONTEND-CHANGE-OK)"
        status: pass
    human_judgment: false

duration: ~33min
completed: 2026-09-02
status: complete
---

# Phase 89 Plan 03: Guard Right-Sizing — Corpus Precision & Proportionality (Doc Reconciliation) Summary

**CLAUDE.md's single global `scripts/__tests__/` line ceiling replaced with a per-suite
proportionality rule carrying no number — naming `failsafe-binding.test.sh` (2,134 lines,
re-derived) as the one plainly disproportionate suite without bringing it under a threshold — and
five stale planning-document surfaces (two around the retired global cap, four around NR-87-01)
reconciled to match reality, closing TEST-18 and TEST-19.**

## Performance

- **Duration:** ~33 min
- **Started:** ~2026-09-02T23:20:00Z (approximate — reading/design phase not separately timed)
- **Completed:** 2026-09-02T23:53:14Z
- **Tasks:** 3
- **Files modified:** 5 (`CLAUDE.md`, `.planning/STATE.md`, `.planning/MILESTONES.md`,
  `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`)

## Accomplishments

- Rewrote CLAUDE.md calibration rule 3: the retired global line ceiling replaced with a per-suite
  obligation carrying **no number** — name what a file guards, justify the extension against that
  subject's own size. `failsafe-binding.test.sh` is named by name (re-derived at **2,134 lines**,
  down from the phase's own 2,282-line starting point) as the one plainly disproportionate suite,
  with its reason (roughly half is a test *of* the guard) and paydown direction (the corpus
  machinery, not the verdict functions) — not brought under a threshold this phase (D-89-11
  through D-89-14).
- Swept CLAUDE.md's "The TEST-08 guard — how to extend it" section of the two claims Plan 02
  falsified: the hardcoded `(48 ids) / (16 ids)` corpus size (replaced with the D-89-01 exact-set
  and D-89-06 one-id-per-signature extension contract) and the paragraph warning against trusting
  the now-deleted `[self] D-08` assertion (removed; the exact-set corpus is now stated as the sole
  durable guarantee). `line_containing()`/`pom_failsafe_bounds()`/`wf_step_bounds()` still named as
  deliberate text-matching call sites.
- CLAUDE.md net shorter: 503 -> 502 lines, satisfying the plan's own shrink gate after several
  rounds of trimming to fit every must_have into fewer lines than the deleted content freed.
- Swept the retired global-ceiling claim from STATE.md's Accumulated Context (replaced with the
  per-suite framing), MILESTONES.md's v4.3 Known Gaps entry (reworded historical: "sat at ... at
  v4.3 close"), and PROJECT.md's three touch points (target features, § Active in-scope, § Context
  directory-size bullet) — all reframed as delivered/historical rather than in-force.
- Closed TEST-19: re-derived both `ImportHistoryTable` line counts live (**53 < 54**), confirming
  NR-87-01 (already closed 2026-08-31 per `87-SECURITY.md`) actually holds. Reconciled all four
  stale "open at 70 lines" surfaces and set `REQUIREMENTS.md`'s TEST-19 Status cell to exactly
  `Complete` via the `requirements mark-complete` CLI, with the nuance in a new footnote.
- No mechanical proportionality checker added anywhere — the rule is CLAUDE.md prose only, per
  D-89-11 and the milestone's own guard-shrinking direction.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rewrite CLAUDE.md calibration rule 3, sweep the TEST-08-guard section** - `082102b` (docs)
2. **Task 2: Sweep global-ceiling claims out of the live planning documents** - `b91c4b6` (docs)
3. **Task 3: Close TEST-19 — reconcile NR-87-01, both counts re-derived** - `61690b4` (docs)

**Plan metadata:** committed separately below.

## Files Created/Modified

- `CLAUDE.md` — calibration rule 3 rewritten (per-suite, no number, names
  `failsafe-binding.test.sh`); TEST-08-guard section swept of stale corpus counts and the deleted
  `[self] D-08` paragraph. Net: 503 -> 502 lines.
- `.planning/STATE.md` — Accumulated Context ceiling bullet replaced with per-suite framing; Open
  Gaps NR-87-01 bullet removed (no longer an open gap). Dated Phase 88 Decisions-log entry left
  untouched (historical).
- `.planning/MILESTONES.md` — v4.3 Known Gaps ceiling bullet and NR-87-01 entry both reworded to
  historical/CLOSED framing. Phase 86's line narrating the then-current 6,019-line bound left
  untouched (historical).
- `.planning/PROJECT.md` — three v4.4-scoping bullets (target features, § Active in-scope, §
  Context) reframed from planned to delivered/point-in-time; Closeout-note and § Active NR-87-01
  occurrences reworded CLOSED with the corrected 53-line figure.
- `.planning/REQUIREMENTS.md` — TEST-19 checkbox checked; traceability Status cell set to exactly
  `Complete` via CLI; new footnote beneath the table carrying the TEST-19 nuance.
- `.planning/WINDOWS.md` — created (via `gsd-tools windows append`), recording one open `deviation`
  entry for the Task 1 verify-gate false positive (see Deviations below).

## Decisions Made

See `key-decisions` in frontmatter. Summary: the rewritten rule 3 carries no number and names
`failsafe-binding.test.sh` directly with a re-derived figure; both exceedance narratives were
deleted outright per D-89-14/D-88-13; the STATE.md NR-87-01 bullet was removed (not reworded) since
it is no longer an open gap, while MILESTONES.md/PROJECT.md kept the historical figure alongside a
CLOSED marker since those sections are partly a historical record; REQUIREMENTS.md's Status cell
was set via the CLI to guarantee exact-enum compliance.

## Deviations from Plan

### Auto-fixed Issues

None — no code bugs, missing functionality, or blockers encountered; this plan is a pure
documentation reconciliation pass with no application code touched.

### Other Deviations

**1. [Plan-verify imprecision] Task 1's literal `grep -c 'Do not trust' CLAUDE.md == 0` gate
false-positives against unrelated content**
- **Found during:** Task 1 verification
- **Issue:** The plan's `<verify>` command greps the whole file for the bare phrase "Do not
  trust", intending to confirm the D-08 self-discipline paragraph ("Do not trust the `[self]
  D-08` assertion...") was removed. CLAUDE.md separately contains an unrelated sentence — "Do not
  trust that message" — in the "Phase completion is NOT automatic" section (~line 188), about
  `verify-work`'s false completion claim. This plan does not touch that section, and the sentence
  predates this phase.
- **Resolution:** Did not edit the unrelated section to satisfy the over-broad literal match.
  Instead verified the actual done-criterion directly: `grep -n "Do not trust the" CLAUDE.md` and
  `grep -n "\[self\] D-08" CLAUDE.md` both return zero matches, confirming the D-08-specific
  paragraph and its exact identifying phrase are gone.
- **Files modified:** None beyond Task 1's planned CLAUDE.md edit.
- **Verification:** Targeted greps above, both zero; the semantically-equivalent
  `TEST08-SECTION-SWEPT-SEMANTIC` check (48-ids hardcode gone, `line_containing` still present,
  `[self] D-08` gone) passes.
- **Recorded:** `.planning/WINDOWS.md` entry #1, kind `deviation`, status `open` — a plan-authoring
  note for whoever next edits that verify command, not an application defect.

---

**Total deviations:** 1 (plan-verify-gate imprecision, not a code or content defect).
**Impact on plan:** None on delivered content — every done-criterion for Task 1 is independently
verified true. The deviation is purely about the literal shape of one `<verify>` command in the
PLAN.md, recorded for traceability rather than silently worked around.

## Issues Encountered

CLAUDE.md's `CLAUDE-NET-SHRINK-OK` verify gate required several rounds of tightening the rewritten
rule 3 and TEST-08-guard prose — early drafts covered every must_have but were more verbose than
the content they replaced, growing the file instead of shrinking it. Resolved by iteratively
compacting wording (merging sentences, cutting redundant phrasing) across five edit passes until
`wc -l` confirmed 502 < 503. No content requirement was dropped in the process — the final text
still names the subject-naming obligation, carries no number, and names
`failsafe-binding.test.sh` with its reason and paydown direction.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- TEST-18 and TEST-19 both satisfied by this plan's changes. Per the plan, TEST-16/17/18 are
  formally marked `Complete` in `.planning/REQUIREMENTS.md`'s traceability table by
  `gsd_run query phase.complete 89` at phase close (TEST-19 was marked directly by this plan's
  Task 3, per D-89-16/the plan's own instruction that TEST-19 is not gated by that same-plan-close
  batching).
- Phase 89 is now fully executed: all three plans (corpus precision, corpus reduction, proportionality
  doc reconciliation) have SUMMARYs. Ready for `/gsd-verify-work 89` and phase completion.
- `failsafe-binding.test.sh` was not touched by this plan (confirmed via `git log` — last modified
  by Plan 02's `9e6ba56`) and remains green at 31 assertions, self-count OK.
- `.planning/WINDOWS.md` now exists with one open `deviation` entry (the Task 1 verify-gate
  imprecision above) — the next phase or a future doc-pass should judge whether to fix the literal
  grep in the (now-executed) `89-03-PLAN.md`, which is optional since the plan has already run.

## Self-Check: PASSED

- `[ -f CLAUDE.md ]`, `[ -f .planning/STATE.md ]`, `[ -f .planning/MILESTONES.md ]`,
  `[ -f .planning/PROJECT.md ]`, `[ -f .planning/REQUIREMENTS.md ]` — all FOUND
- `git log --oneline --all --grep="89-03"` returns 3 commits (`082102b`, `b91c4b6`, `61690b4`)
- All plan-level `<verification>` commands re-run and green: `doc-links.test.sh` (6/6),
  `failsafe-binding.test.sh` (31/31, untouched by this plan), `ci-wiring.test.sh` (41/41),
  `node gsd-tools.cjs query progress` (exit 0), `wc -l` on both `ImportHistoryTable` files
  (53 < 54), `git diff --name-only -- frontend/` (empty)
- `git status --short` shows only `.gsd/` and `.planning/milestone.lock` as untracked (pre-existing,
  not created by this plan's tasks) after all three task commits

---
*Phase: 89-guard-right-sizing-corpus-precision-proportionality*
*Completed: 2026-09-02*
