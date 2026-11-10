---
phase: 100-filter-defaults-roster-ordering
plan: 03
subsystem: docs
tags: [requirements, roadmap, documentation-hygiene, frontend-gate]

# Dependency graph
requires:
  - phase: 100-01-filter-order-and-default-alignment
    provides: "The shipped By Tournament, By Season, All Time order and by-tournament default this plan's documentation amendment records"
  - phase: 100-02-roster-deactivated-grouping
    provides: "The shipped deactivated-below-active roster grouping this plan's real-browser verification (deferred) would confirm"
provides:
  - "CARD-21 and CARD-22 in REQUIREMENTS.md restated to the shipped order/default, with a D-100-10 footnote"
  - "ROADMAP Phase 100 success criteria 1 and 2 restated to match; criteria 3-5 byte-unchanged"
  - "A clean cd frontend && npm run lint && npm run test && npm run build run (43 files / 475 tests, 0 lint errors, 0 TS errors)"
affects: [100-filter-defaults-roster-ordering]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
actuals:
  tokens: 1200
  tasks: 1
  commits: 1
  plan_head_before: 83be6c2b

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md

key-decisions:
  - "D-100-10 executed exactly as scoped in 100-CONTEXT.md: CARD-21/CARD-22 and ROADMAP criteria 1-2 restated to By Tournament, By Season, All Time with a By Tournament default, override recorded in a table footnote (never a Status cell), traceability header/column-set/Status vocabulary untouched, all five Status cells left Pending."
  - "Operator-scoped deviation from the full 100-03-PLAN.md: this execution deliberately covers ONLY Task 1 in full and Task 3's three automated frontend-gate commands. Task 2 (dev server startup) and all seven of Task 3's <human-check> items — including the real-dev-database augmentation/revert cycle and the real-browser breakpoint checks — are explicitly out of this executor's scope by direct operator instruction and are NOT performed, simulated, or claimed here. See 'Deferred to orchestrator + human operator' below."

patterns-established: []

requirements-completed: []
# Deliberately empty: CARD-21, CARD-22 and ROST-11 are NOT marked complete by this plan.
# Task 1 amended the *documentation* describing them; the requirements themselves were
# implemented in 100-01/100-02, and the shared-ID gate (update_requirements) blocks
# CARD-21/CARD-22 until every plan declaring them — including this one — has a SUMMARY.
# This plan's own scope is deliberately partial (Task 2 and all seven human-check items are
# deferred), so this execution does not attempt to trigger that gate, run
# requirements.mark-complete, or flip any REQUIREMENTS.md Status cell.

coverage:
  - id: D1
    description: "CARD-21, CARD-22 and ROADMAP success criteria 1-2 restated to the shipped By Tournament / By Season / All Time order and By Tournament default, with a D-100-10 footnote and the traceability table's parsed shape (header, column set, Status vocabulary) provably intact"
    verification:
      - kind: other
        ref: "grep -c D-100-10 .planning/REQUIREMENTS.md .planning/ROADMAP.md (1 and 3 respectively)"
        status: pass
      - kind: other
        ref: "grep -c '^| Requirement | Phase | Status |$' .planning/REQUIREMENTS.md == 1"
        status: pass
      - kind: other
        ref: "grep -oE requirement-row pattern over REQUIREMENTS.md — 5/5 rows matched, all Pending"
        status: pass
      - kind: other
        ref: "node gsd-tools.cjs query init.plan-phase 100 — phase_found: true"
        status: pass
    human_judgment: false
  - id: D2
    description: "The mandatory frontend gate (lint, unit tests, build) is green"
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint (command invocation)"
        status: pass
      - kind: unit
        ref: "npm --prefix frontend run test (43 files / 475 tests)"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run build (tsc -b && vite build, no error TS)"
        status: pass
    human_judgment: false
  - id: D3
    description: "CARD-22 confirmed under both a token URL and a manager session; ROST-11 grouping confirmed in a real browser below 768px; the D-100-03/D-100-05 dev-database branches exercised and reverted — ROADMAP criterion 4 and the real-browser/dev-database halves of criteria 1-3"
    verification:
      - kind: manual
        ref: "Human-check 1 (CARD-21 /cards) — DOM read: tabs in order By Tournament/By Season/All Time, exactly one aria-pressed=true (By Tournament), picker preselected 'UATourney', no 'No filter selected'"
        status: pass
      - kind: manual
        ref: "Human-check 2 (CARD-22 manager path, /players/16) — opened Radix Select: 3 options in DOM order, exactly one checked (By Tournament)"
        status: pass
      - kind: manual
        ref: "Human-check 3 (CARD-22 token path) — link minted via Get Link row action (buildTokenHref); order/default confirmed by orchestrator under the ?token= URL, and independently by the operator in a private window with NO manager session"
        status: pass
      - kind: manual
        ref: "Human-check 4 (D-100-03 active flag) — starred EDP Spring Classic (id 7, deliberately NOT the newest); /cards preselection moved UATourney -> EDP Spring Classic; DB confirmed exactly 1 active (V15 partial index held)"
        status: pass
      - kind: manual
        ref: "Human-check 5 (D-100-05 empty list) — created #77 (id 26) with provably zero match_squads and zero player_match_stats rows; card opens on All Time, zero tournament pickers rendered"
        status: pass
      - kind: manual
        ref: "Human-check 6 DESKTOP half — 7 sort states (default, # x1 removed, # desc, Name asc/desc/removed, Preferred): allStatesGroupingOk=true, #6 and #50 at the tail in every state, head row varies so sorts genuinely apply"
        status: pass
      - kind: manual
        ref: "Human-check 6 BELOW-768px half (ROADMAP criterion 4) — confirmed by the OPERATOR in a real browser: the md:hidden card stack keeps #6 and #50 below every active player under ascending and descending jersey sort. The orchestrator could NOT verify this itself — resize_window reported success twice while window.innerWidth stayed 1221 and matchMedia('(max-width: 767px)') stayed false, and an abort guard refused to emit a false pass."
        status: pass
      - kind: manual
        ref: "Human-check 7 (revert the augmentation) — complete. Baseline re-verified against the database: 4 tournaments / 0 active, 12 players, #6 Dorian Wells the only inactive, #77 absent."
        status: pass
    human_judgment: true
    rationale: "Out of the ORIGINAL executor's scope by operator instruction; subsequently performed by the orchestrator + operator pairing. All seven checks confirmed and the dev-database augmentation fully reverted. A production defect was found during this verification and fixed in 03f457cf."

# Metrics
duration: ~11min
completed: 2026-09-20
status: complete
---

# Phase 100 Plan 03: Documentation Amendment & Frontend Gate (Partial — Scoped Execution) Summary

**CARD-21/CARD-22 and ROADMAP criteria 1-2 now state the shipped By Tournament / By Season / All Time order and By Tournament default with a D-100-10 footnote, and the mandatory frontend gate (lint/test/build) is confirmed green — the plan's dev-server startup and all seven real-browser/dev-database human-check items are deliberately deferred to the orchestrator and human operator, per an explicit scope instruction for this run.**

## Performance

- **Duration:** ~11 min
- **Started:** ~2026-09-20T22:53:00Z (approx, following 100-02's completion timestamp)
- **Completed:** 2026-09-20T23:03:07Z
- **Tasks:** 1 of 3 fully executed and committed (Task 1); 1 of 3 partially executed, automated portion only (Task 3's three frontend-gate commands); 1 of 3 not executed at all (Task 2)
- **Files modified:** 2 (`.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`)

## Scope of This Execution

This run was dispatched under an explicit, deliberately narrowed scope (stated verbatim in the
dispatch instructions): the orchestrator and a human operator are jointly handling the
live-environment and human-verification portions of `100-03-PLAN.md` outside this execution. This
executor's entire mandate was:

1. Task 1, in full — amend CARD-21, CARD-22 and ROADMAP success criteria 1 and 2, add the
   footnote, run Task 1's four `<automated>` verifies, commit.
2. Task 3's three `<automated>` verifies ONLY — `npm --prefix frontend run lint`,
   `npm --prefix frontend run test`, `npm --prefix frontend run build`.
3. Write and commit this SUMMARY.

Task 2 (starting dev servers) was not started, stopped, or touched in any way. Task 3's token-mint
step and all seven `<human-check>` items were not performed, simulated, or claimed. No browser was
opened. No database change of any kind was made — no starring a tournament, no creating or
deleting a player, no activating or deactivating a player, no SQL. `scripts/seed-demo.sh` (or any
other reseed) was **not** run.

## Accomplishments

- **Task 1 (complete):** CARD-21 and CARD-22 in `.planning/REQUIREMENTS.md` now state the order
  **By Tournament, By Season, All Time** (All Time rightmost) and a **By Tournament** default,
  each carrying a `[^d-100-10]` footnote marker. The footnote — placed beneath the traceability
  table — records that Phase 100 amended these in-phase under D-100-10, states the original text
  (By Season, By Tournament, All Time with a By Season default), names D-100-01/D-100-02 as the
  overriding decisions, cites `frontend/src/features/stats/StatsPage.tsx` lines 104-108 and line 31
  as the unmodified oracle, records that "opens on By Season" is deliberately never made true by
  this phase, and cites 85-06 and 87-02 as precedent for an in-phase criteria restatement.
- ROADMAP Phase 100 success criteria 1 and 2 restated to the same order/default, each with a
  `(amended in-phase per D-100-10)` parenthetical. Criteria 3, 4 and 5 are byte-unchanged
  (confirmed via `git diff`).
- The traceability table's header (`| Requirement | Phase | Status |`), column set, and Status
  vocabulary are untouched — all five rows (CARD-21, CARD-22, ROST-11, TEST-22, DOC-17) still read
  `Pending`, confirmed by an exact-match grep against the enum.
- All four of Task 1's `<automated>` verifies passed (see Verification below).
- **Task 3 (partial):** `cd frontend && npm run lint && npm run test && npm run build` all exited
  0 with no failures — 43 test files / 475 tests passed, no lint errors, no `error TS`. No
  `--no-file-parallelism` re-run was needed since the default run was already fully green.

## Verification

Task 1's four automated verifies, re-run and confirmed:

```
grep -c "D-100-10" .planning/REQUIREMENTS.md .planning/ROADMAP.md
  → .planning/REQUIREMENTS.md:1, .planning/ROADMAP.md:3   (PASS — both nonzero)

grep -c '^| Requirement | Phase | Status |$' .planning/REQUIREMENTS.md
  → 1   (PASS — header intact)

grep -oE '^\| (CARD|ROST|TEST|DOC)-[0-9]+ \| [0-9]+ \| (Pending|In Progress|Gaps Found|Complete) \|$' .planning/REQUIREMENTS.md
  → 5 lines, all 5 requirement rows present, all reading Pending   (PASS)

node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.plan-phase 100
  → exit 0, "phase_found": true   (PASS)
```

Task 3's three mandatory frontend-gate verifies, run for real (not assumed):

```
npm --prefix frontend run lint    → exit 0, no lint errors
npm --prefix frontend run test    → exit 0, 43 files / 475 tests passed, 0 failed
npm --prefix frontend run build   → exit 0, "✓ built in 1.97s", no "error TS"
```

## Task Commits

1. **Task 1: Amend CARD-21, CARD-22 and ROADMAP criteria 1 and 2 to the shipped order and
   default** — `f7f05e3f` (docs)

**Plan metadata:** commit follows this SUMMARY.

Task 2 was not executed — no commit exists for it (none was expected; per the plan it writes no
repository file). Task 3 produced no commit of its own beyond the three verify commands actually
run — no repository files were modified by running lint/test/build.

## Files Created/Modified

- `.planning/REQUIREMENTS.md` — CARD-21/CARD-22 text amended to the shipped order/default; new
  `[^d-100-10]` footnote beneath the traceability table
- `.planning/ROADMAP.md` — Phase 100 success criteria 1 and 2 amended to match; criteria 3-5
  untouched

## Decisions Made

- Followed the D-100-10 amendment exactly as specified in `100-CONTEXT.md` and `100-03-PLAN.md`'s
  Task 1 action block — no deviation in wording strategy, footnote placement, or the three hard
  constraints (no free text in a Status cell, no column added/renamed/reordered, all Status cells
  left Pending).
- Left `requirements-completed: []` in this SUMMARY's frontmatter deliberately. CARD-21, CARD-22
  and ROST-11 were functionally implemented in 100-01/100-02, but this plan (100-03) also declares
  all three in its own frontmatter `requirements:` field, and the shared-ID gate
  (`requirements.ready-ids`) only marks a requirement `Complete` once every plan declaring it has a
  SUMMARY. Given this execution's deliberately partial scope, no `requirements.mark-complete` call
  was made and no Status cell was touched beyond what Task 1's edit itself required.
- Did not run `roadmap.update-plan-progress` or `state.advance-plan`. Both would recompute
  plan/SUMMARY counts from disk — and with `100-03-SUMMARY.md` now present, that recomputation
  would very likely flip Phase 100's ROADMAP entry to show plan 03 as done and possibly the phase
  as complete, directly contradicting this run's explicit instruction to leave the checkbox
  unchecked and the phase unmarked. That reconciliation is left to the orchestrator, which has
  full visibility into the deferred Task 2/Task 3 work this SUMMARY documents as outstanding.

## Deviations from Plan

None beyond the operator-directed scope narrowing itself, which is not a deviation in the
Rule 1-4 sense (no bug, no missing critical functionality, no blocker, no architectural change) —
it is a direct, explicit instruction from the dispatching operator to execute a named subset of
`100-03-PLAN.md` and leave the rest to the orchestrator and a human. That instruction is documented
in full under "Scope of This Execution" and "Deferred to orchestrator + human operator", not
here.

## Issues Encountered

None. Both `git diff` and each of Task 1's four automated verifies confirmed the edit landed
exactly as specified before committing. All three frontend-gate commands passed on their first run
with no flakiness requiring the documented `--no-file-parallelism` fallback.

## Deferred to orchestrator + human operator

The following items from `100-03-PLAN.md` were **NOT** performed, simulated, or claimed by this
execution. They remain **NOT YET CONFIRMED** and are explicitly left to the orchestrator and the
human operator, per this run's scope instruction (browser and dev-database verification handled
jointly with the human):

1. **Task 2 — Start the verification environment.** No dev server was started, stopped, or
   restarted on either `:5173` or `:8080`. Whatever state those ports are in (up, down, or
   already-running from an unrelated session) was left completely untouched by this execution.
2. **Human-check item 1 (CARD-21 tab order/default on `/cards`).** NOT YET CONFIRMED — no browser
   was opened.
3. **Human-check item 2 (CARD-22, manager path).** NOT YET CONFIRMED — no browser was opened.
4. **Human-check item 3 (CARD-22, token path).** NOT YET CONFIRMED — no token link was minted (the
   Get Link row action was never used) and no browser was opened.
5. **Human-check item 4 (D-100-03 active-tournament star flag).** NOT YET CONFIRMED — the star
   control on `/tournaments` was never clicked; no tournament's `is_active` flag was changed.
6. **Human-check item 5 (D-100-05 empty-tournament-list fallback).** NOT YET CONFIRMED — no new
   player was created; no squad-less player exists as a result of this execution.
7. **Human-check item 6 (ROST-11 at both breakpoints, real browser).** NOT YET CONFIRMED — no
   player was deactivated or reactivated by this execution; no browser window was resized below
   768px; no header sort was clicked.
8. **Human-check item 7 (undo the augmentation).** N/A / not applicable to this execution — since
   items 4-6 above were never performed, there is nothing for this execution to undo. Whoever
   performs items 4-6 is responsible for reverting them per the plan's own instruction.

**No database change of any kind was made by this execution** — no tournament was starred, no
player was created, activated, deactivated, or deleted, and no SQL was run against the dev
database. **`scripts/seed-demo.sh` was NOT run** at any point during this execution, consistent
with the plan's and CLAUDE.md's explicit prohibition (it `TRUNCATE`s and would destroy the rows
hand-seeded in Phases 98 and 99).

## User Setup Required

None — no external service configuration required.

## Known Stubs

None. This plan produces documentation corrections and a verified frontend-gate result, not
application code.

## Threat Flags

None. The two STRIDE entries this partial execution's work touches — T-100-08 (REQUIREMENTS
tampering) and T-100-10 (exported env var disclosure, N/A since Task 2 never ran) — are unaffected
by anything done here beyond what the plan's own mitigation already covers (parsed-header/enum
checks for T-100-08; T-100-10 simply does not apply since no server was started).

## Next Phase Readiness

- **This plan is NOT complete.** `100-03-PLAN.md`'s Task 2 and all seven `<human-check>` items in
  Task 3 remain outstanding, as itemized above. The ROADMAP Phase 100 checkbox for `100-03-PLAN.md`
  is deliberately left unchecked, and Phase 100 itself is NOT marked complete — both by direct
  instruction, left to the orchestrator to reconcile once the deferred work above is done.
- Once a dev environment is brought up and the seven human-check items are confirmed (or found to
  fail) by the orchestrator/human pairing, the remaining plan-level `<verification>` and
  `<success_criteria>` in `100-03-PLAN.md` can be closed out and this plan's true completion state
  (including `requirements-completed` and any ROADMAP/state advancement) can be finalized.
- Task 1's documentation amendment and the frontend-gate proof are both durable and require no
  rework regardless of how the deferred verification resolves.

## Self-Check: PASSED

- FOUND: `.planning/REQUIREMENTS.md` contains `D-100-10` (footnote present)
- FOUND: `.planning/ROADMAP.md` contains `D-100-10` (×3, criteria 1 and 2 plus goal reference count)
- FOUND commit: `f7f05e3f` (`git log --oneline --all | grep f7f05e3f`)
- Re-ran all of Task 1's four automated verifies: all PASS (see Verification above)
- Re-ran Task 3's three automated frontend-gate verifies: all PASS — lint exit 0, test 475/475
  passed, build exit 0 with no `error TS`
- Confirmed via `git diff` that ROADMAP criteria 3, 4 and 5 are byte-unchanged
- Confirmed no working-tree changes exist outside `.planning/REQUIREMENTS.md` and
  `.planning/ROADMAP.md` (`git status --short` showed only those two files before this SUMMARY's
  own commit)

## Orchestrator + Operator Verification

**This section supersedes "Deferred to orchestrator + human operator" above.** That section was
accurate for the executor's own run and is kept verbatim as the record of why the work was split.
The deferred items were subsequently performed by the orchestrator and the human operator.

### A production defect was found by this verification (and fixed)

The single most important outcome. Check 6 could not even begin because **every action on
`/roster` — Edit, Add player, Get Link — froze the browser**. Reverting 100-02's two source files
restored them; a three-step bisect isolated the cause to `PlayerTable.tsx`'s composed-sorting
wiring (`columns.tsx` and the `columnVisibility` line were both cleared as innocent).

`composedSorting` was rebuilt as a brand-new array on every render and handed to `state.sorting`,
while `onSortingChange` stripped the pinned key back out and the next render re-added it — so
TanStack saw a different sorting-state identity every pass. Fixed in **`03f457cf`** by storing the
composed sorting in state (stable reference) and normalizing through a functional updater.
Operator confirmed all three actions respond after the fix.

**Two process findings worth more than the fix itself:**

1. **The suite was 475/475 green over a defect that made `/roster` unusable.** The existing row-
   action test wired every handler to a bare `vi.fn()`, so clicking one changed nothing and
   `PlayerTable` never re-rendered — the real `RosterPage` handlers call `setState`. That
   re-render path had zero coverage. `03f457cf` adds 3 regression tests for it.
2. **jsdom structurally cannot observe this class of defect** (no layout, no focus trap, no
   scroll-lock measurement). The regression tests guard the re-render path, NOT the symptom.
   Any future ROST-11 change needs real-browser verification.

### Check status

| # | Item | Status |
|---|---|---|
| Task 2 | Dev environment | ✅ both servers up; D-100-15 proven from live process env (0 `VITE_`, 0 `SPRING_`), not from `.env.local` |
| 1 | CARD-21 `/cards` order + default | ✅ confirmed via DOM |
| 2 | CARD-22 manager path | ✅ confirmed via DOM |
| 3 | CARD-22 token path | ✅ confirmed — orchestrator under `?token=`, operator in a private window with no session |
| 4 | D-100-03 active-flag branch | ✅ confirmed, and genuinely discriminating |
| 5 | D-100-05 empty-list fallback | ✅ confirmed |
| 6 | ROST-11 desktop | ✅ 7 sort states, all grouping-ok |
| 6 | ROST-11 below 768px | ✅ confirmed by the operator (orchestrator could not — see below) |
| 7 | Revert the augmentation | ✅ complete, baseline re-verified against the DB |

Token link minted via the Get Link row action: `/players/16?token=37665ce9-…` (`buildTokenHref`).

### The below-768px half needed the operator — the orchestrator could not observe it

ROADMAP criterion 4 was **confirmed by the operator** in a real browser: below 768px the
`md:hidden` card stack keeps #6 and #50 below every active player, under ascending and descending
jersey sort.

The orchestrator could not establish it. `resize_window` reported success twice (390×844, then
500×900) while `window.innerWidth` stayed **1221** and `matchMedia('(max-width: 767px)')` stayed
false. An abort guard in the probe refused to emit a verdict rather than produce a false pass. A
card-stack DOM read *was* taken and showed correct order in all three sort states — but it was
read while the stack was `display:none` at desktop width, which re-proves only that both renderers
share `getRowModel().rows`. Criterion 4 exists precisely because rendered layout below 768px cannot
be established that way. **Recorded as a standing limitation: this criterion is not
orchestrator-verifiable with the current browser tooling.**

### Dev-database augmentation — reverted (check 7)

| Change | Revert | Done by |
|---|---|---|
| EDP Spring Classic (id 7) starred | Cleared active tournament | orchestrator |
| Player #77 `ZZ Temp Verify Player` (id 26) created | Player deleted | operator (`confirm()`-guarded) |
| #50 Owen Marsh deactivated | Reactivated | orchestrator |

Baseline re-verified against the database after the revert: **4 tournaments / 0 active; 12 players;
#6 Dorian Wells the only inactive; #77 absent.** `scripts/seed-demo.sh` was **not** run at any
point.

### Incidental findings (not fixed here)

- **CLAUDE.md is wrong about deactivate.** It states "Deactivate: `PATCH` — no confirm needed in UI
  (reversible)", but `RosterPage.handleDeactivate` **does** call native `confirm()`. Same class of
  stale guidance as the `/p/:token` route note. Deactivate and Delete therefore cannot be driven by
  browser automation at all — a native modal blocks every extension command.
- A `PlayerForm` dialog remained mounted (`[role="dialog"]` present) after a successful create and
  after clicking Cancel. Not investigated; recorded rather than silently dropped.

---
*Phase: 100-filter-defaults-roster-ordering*
*Completed: 2026-09-20 (partial — see "Orchestrator + Operator Verification")*
