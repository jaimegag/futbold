---
phase: 98-player-card-mobile-polish
plan: 03
subsystem: ui
tags: [react, container-queries, tanstack-query, cache-invalidation, tdd, vitest]

# Dependency graph
requires:
  - phase: 98-player-card-mobile-polish (98-01, 98-02)
    provides: the CARD-20 manager-mode tournaments route (viewTournamentsManager query key) and
      the container-relative (cqw) phone pitch sizing this plan raises the floor on
provides:
  - "STAT-17 gap closure: phone pitch dot base 12->17cqw (span 15->10, max held 27cqw), smallest
    label clears 7px at the 142px structural minimum pitch container, real-browser verified"
  - "phonePitchSizing() / PHONE_PITCH_SIZING exported pure function + constant set, replacing the
    dead unreachable label floor WR-03 identified"
  - "WR-01: useUpdateSquad invalidates queryKeys.players.viewTournamentsManager(playerId) for
    every player in a saved squad, closing the cache-staleness gap on the manager By Tournament list"
  - "WR-02: pinned-shape + cache-isolation drift guard for viewTournamentsManager in queryKeys.test.ts"
affects: [player-detail, stats, match]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
# Same estimateTokens scale (chars/4 over the realized diff), never a harness token count.
actuals:
  tokens: 2840
  tasks: 2
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Extract presentation-constant sizing logic into one exported pure function + one exported
      constant object so a vitest unit test can pin the arithmetic directly, since jsdom cannot
      resolve cqw units or measure rendered layout"
    - "React Query mutation onSuccess fans out invalidateQueries once per affected entity id
      (bounded to the entities actually present in the mutation payload), never a broad key prefix"

key-files:
  created:
    - frontend/src/features/match/useMatchMutations.test.ts
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/lib/queryKeys.test.ts

key-decisions:
  - "Dot base 12->17cqw / span 15->10 / threshold 19.6->22.1cqw are derived constants (documented
    in 98-03-PLAN.md's arithmetic section), not tuned by feel — the minimum label is now dot base
    times label ratio, with no separate floor constant that could stop binding unnoticed"
  - "WR-01 fix scoped to invalidating one key per player present in the saved squad, never a broad
    player-view prefix (would also refetch stats/matches/tournament-detail on every squad save)"
  - "Squad-removal and token-side staleness gaps recorded as named residuals (WINDOWS.md id 3),
    not fixed — recovering prior squad membership would add an indirection layer this project's
    proportionality rule says must earn itself, and the benign error direction doesn't earn it"

patterns-established:
  - "Pattern: presentation sizing constants live as an exported {BASE}_SIZING object + exported
    pure sizing function beside the component, tested by importing the function directly rather
    than asserting on rendered DOM (jsdom cannot observe cqw/layout)"

requirements-completed: [CARD-20, STAT-17, ROST-10]

coverage:
  - id: D1
    description: "Phone pitch dot base raised 12->17cqw so the smallest reachable position-code
      label clears 7px at the 142px structural minimum pitch container (STAT-17 gap closure)"
    requirement: STAT-17
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#phone pitch sizing floor (STAT-17 gap closure)"
        status: pass
      - kind: manual_procedural
        ref: "real-browser device-emulation check at 390px/360px/1280px, resolved checkpoint (see Human Verification below)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Squad-save invalidates the manager tournaments key for every player in the saved
      squad, closing the CARD-20 code-review cache-staleness finding (WR-01)"
    requirement: CARD-20
    verification:
      - kind: unit
        ref: "frontend/src/features/match/useMatchMutations.test.ts#invalidates the squad key and the manager tournaments key for every player in the saved squad"
        status: pass
    human_judgment: false
  - id: D3
    description: "viewTournamentsManager's array shape is pinned and proven structurally distinct
      from viewTournaments(token), closing the WR-02 drift-guard gap"
    requirement: CARD-20
    verification:
      - kind: unit
        ref: "frontend/src/lib/queryKeys.test.ts#viewTournamentsManager(playerId) matches [\"player-view\", \"tournaments-manager\", playerId]"
        status: pass
      - kind: unit
        ref: "frontend/src/lib/queryKeys.test.ts#viewTournamentsManager(id) is not equal to viewTournaments(token) for the same underlying value (98-03 WR-02, cache isolation)"
        status: pass
    human_judgment: false
  - id: D4
    description: "ROST-10 unregressed — read-only roster (canWrite false) still renders no actions
      header, no task required this round"
    requirement: ROST-10
    verification: []
    human_judgment: true
    rationale: "No task touched roster code this plan; carried as a must-have truth only. Already
      independently verified in a real browser in Phase 98's prior verification pass (900px,
      0px delta) — nothing new to re-prove here."

# Metrics
duration: 40min
completed: 2026-09-19
status: complete
---

# Phase 98 Plan 03: STAT-17 Gap Closure & CARD-20 Cache-Staleness Hardening Summary

**Phone pitch dot base raised 12→17cqw so the smallest position label clears 7px at the pitch's
structural 142px minimum, and squad-save now invalidates the manager tournaments cache key so a
trading card's By Tournament list refreshes instead of serving up to 60s of stale data.**

## Performance

- **Duration:** 40 min (00:27–01:07 local, spanning both tasks; Task 1 committed in a prior
  session, Task 2 completed and committed in this continuation)
- **Started:** 2026-09-19T04:27:14Z (Task 1's first commit)
- **Completed:** 2026-09-19T05:07:27Z (Task 2's GREEN commit)
- **Tasks:** 2
- **Files modified:** 5 (1 created, 4 modified)

## Accomplishments

- **STAT-17 gap closed.** `PositionBreakdownTable.tsx`'s phone pitch dot sizing extracted into one
  exported pure function (`phonePitchSizing`) and one exported constant set (`PHONE_PITCH_SIZING`).
  Dot base raised 12→17cqw (span 15→10, max held at the unchanged 27cqw), value-print threshold
  re-derived 19.6→22.1cqw to keep the same share of dots printing a value. The dead, unreachable
  `Math.max(3.4, …)` label floor WR-03 identified is deleted — the true minimum is now `dotBaseCqw
  * labelRatio`, pinned by a unit test that fails if the base is tuned back down.
- **WR-01 closed.** `useUpdateSquad`'s `onSuccess` now invalidates
  `queryKeys.players.viewTournamentsManager(playerId)` for every player id present in the saved
  squad, alongside the pre-existing squad-key invalidation. Closes the write path CARD-20's
  code-review left open: a manager's By Tournament list previously served a cached list for up to
  60 seconds after a squad change that added or affected a player's tournament participation.
- **WR-02 closed.** Two new tests in `queryKeys.test.ts` pin `viewTournamentsManager`'s exact
  three-element array shape and prove it is structurally distinct from `viewTournaments(token)` for
  the same underlying value — the cache-isolation property its own doc comment claims but had no
  test proving.
- **Real-browser verification approved** (performed by the orchestrator against the seeded
  `futbold_demo` stack; see "Human Verification" below for full measured figures).

## Task Commits

Both tasks followed RED → GREEN (no REFACTOR needed — both implementations were minimal on green):

1. **Task 1: Raise the phone pitch dot base (STAT-17)**
   - `test(98-03)` — `a1648202` — failing test for phone pitch sizing floor
   - `feat(98-03)` — `6c8370de` — raise phone pitch dot base 12->17cqw to clear 7px label floor
2. **Task 2: Invalidate the manager tournaments key on squad save (WR-01, WR-02)**
   - `test(98-03)` — `89696d9f` — failing test for squad-save manager tournaments invalidation
   - `feat(98-03)` — `834c062a` — invalidate manager tournaments key on squad save

**Plan metadata:** committed alongside this SUMMARY (see final commit below).

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` — phone dot/label/value sizing extracted
  into `phonePitchSizing()` + `PHONE_PITCH_SIZING`; dead label floor deleted; constants raised.
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — 5-assertion `describe` block
  pinning the true minimum label (cqw and px terms), the unchanged maximum dot, and the value-print
  cut point.
- `frontend/src/features/match/useMatchMutations.ts` — `useUpdateSquad`'s `onSuccess` now
  invalidates the manager tournaments key per affected player.
- `frontend/src/features/match/useMatchMutations.test.ts` — new file; one regression test proving
  the squad-key and per-player manager-tournaments invalidation.
- `frontend/src/lib/queryKeys.test.ts` — two new tests pinning `viewTournamentsManager`'s shape and
  its cache isolation from `viewTournaments(token)`.

## Decisions Made

- Dot base/span/threshold constants are derived from the plan's own arithmetic (142px structural
  container minimum, 7px legibility bar, 16cqw closest pitch-coordinate separation), not chosen by
  feel — see `98-03-PLAN.md` "The arithmetic — why these constants" for the full derivation.
- WR-01's invalidation is deliberately scoped to players present in the saved squad, never a broad
  `player-view` prefix, to avoid widening the refetch surface beyond what the finding calls for.
- Squad-removal and token-side staleness gaps are named residuals, not fixed (see below).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Scoped `react-refresh/only-export-components` eslint-disable around Task 1's new exports**
- **Found during:** Task 1 (co-exporting a component and two pure helpers from the same file trips
  a Vite fast-refresh HMR-granularity lint, not a correctness rule)
- **Issue:** The plan's own artifact spec requires `phonePitchSizing`/`PHONE_PITCH_SIZING` live in
  `PositionBreakdownTable.tsx` so the test can import them directly (jsdom cannot measure rendered
  cqw output, so re-deriving the arithmetic from rendered DOM was never an option).
- **Fix:** `/* eslint-disable react-refresh/only-export-components */` / `/* eslint-enable ... */`
  scoped to exactly the two new exports.
- **Files modified:** `frontend/src/features/stats/PositionBreakdownTable.tsx`
- **Verification:** `npm run lint` passes; no broader disable was needed.
- **Committed in:** `6c8370de` (Task 1's GREEN commit — already committed and documented before this
  continuation began; restated here per the orchestrator's carry-forward instruction).

---

**Total deviations:** 1 auto-fixed (1 blocking — lint rule vs. plan's own artifact spec).
**Impact on plan:** Necessary for the test to pin the arithmetic directly as the plan requires. No
scope creep — the disable is scoped to exactly the two required exports.

### Named Residuals (recorded, not fixed — per plan)

**1. Squad-removal staleness gap (WR-01's own scope boundary).** A player *removed* from a saved
squad is by definition absent from the saved array, so `useUpdateSquad`'s new invalidation never
fires for them — their By Tournament list may keep listing a tournament they no longer belong to
until the 60s staleTime expires. Recovering the prior squad membership would mean reading the
previous squad out of the cache before mutating, a layer of indirection this project's calibration
rules say must earn itself; the benign direction of the error (a listed tournament resolving to no
stats) does not earn it.

**2. Token-side `viewTournaments(token)` inherits the same theoretical gap** from Phase 93 and is
keyed by a token this mutation does not have, so it is out of reach from this fix.

Both recorded in `.planning/WINDOWS.md` (entry id 3, kind `deviation`, phase 98) per the
broken-windows ledger so they stay visible at ship time.

## Issues Encountered

None — both tasks executed per plan. One tooling gap surfaced while marking requirements complete:
`gsd-tools requirements mark-complete` rejected STAT-17's `In Progress` → `Complete` transition as
`not_found` (the installed gsd-core version's `mark-complete` only accepts a forward status of
`Pending` or `Gaps Found`, despite this project's own CLAUDE.md documenting `In Progress` as also
accepted). Resolved per CLAUDE.md's own guidance: hand-edited the Status cell to a vocabulary-legal
value (`Complete`) rather than working around the tool, and recorded the discrepancy as a
REQUIREMENTS.md scope note.

## Human Verification

Performed by the orchestrator (Chrome-capable) against the seeded `futbold_demo` stack on
:5174 → :8081. This is a **reproduction, not a native 390px viewport render** — Chrome clamped the
window to a 500px minimum, pinning the grid to its 168px minimum track and producing exactly the
142px container the plan names (same code path, same number, but not a literal 390px viewport).

- Phone branch confirmed active (`matchMedia('(max-width: 639.98px)') === true`); pitch container
  driven to exactly **142px**.
- **Smallest label: `RCM` at 7.23px** in a 24.1px dot — the 4-minute one-substitute-appearance case.
  Clears the 7px bar; plan predicted 7.238px, measured 7.23px (within 0.01px).
- Five smallest labels: RCM 7.23 · LB 7.32 · RM 7.36 · RCM 7.39 · CDM 7.49 — all ≥7px.
- `LCM`/`RCM` all render, labelled, none dropped: 7.58 / 7.23 / 7.55 / 7.39px.
- Largest dot 37.8px = 26.6% of the 142px container, consistent with the unchanged 27cqw cap.
- Overlap: 52 real dots checked, **0** label centres occluded by a later-painted dot.
- All 16 position codes present (CAM, CB, CDM, CM, GK, LB, LCB, LCM, LM, LW, RB, RCB, RCM, RM, RW, ST).
- **Desktop D-98-08 holds:** at a real 1280px viewport, dot diameters 21.5–47px (expected 21–47) and
  label sizes exactly `{7, 8.5}` — integer fixed-px values with no continuous cqw-derived sizes,
  confirming the desktop branch never enters the new path. `7.5px` was **absent** from the observed
  set (expected `{7, 7.5, 8.5}`) — dataset-dependent (no dot in the measured slice lands in that
  band), not a regression; the observed set is a strict subset of the expected one, recorded as an
  observation rather than a pass of something unobserved.

## TDD Gate Compliance

Both tasks carry `tdd="true"`. `gsd_run check tdd-red-evidence` is Node-TAP-specific and cannot
classify vitest output, so RED was verified manually against the full vitest log per each task.

| Task | RED commit | RED verified intentional | GREEN commit | REFACTOR |
|------|-----------|---------------------------|---------------|----------|
| Task 1 (STAT-17) | `a1648202` | Yes — target `describe('phone pitch sizing floor (STAT-17 gap closure)')` failed on assertions for the un-implemented `phonePitchSizing` export (not a syntax/discovery error) | `6c8370de` | Not needed |
| Task 2 (WR-01/WR-02) | `89696d9f` | Yes — target test `invalidates the squad key and the manager tournaments key for every player in the saved squad` failed on an `AssertionError` comparing the expected `viewTournamentsManager` invalidation call against the actual squad-only call (captured RED log below); the two `queryKeys.test.ts` guard tests passed immediately since `queryKeys.ts` itself was correctly unchanged (task scope explicitly excludes it) | `834c062a` | Not needed |

RED evidence for Task 2 (captured from the actual vitest run, not narrated):
```
FAIL src/features/match/useMatchMutations.test.ts > useUpdateSquad (98-03 WR-01) >
  invalidates the squad key and the manager tournaments key for every player in the saved squad
AssertionError: expected "invalidateQueries" to be called with arguments: [ { queryKey: [ …(3) ] } ]
  1st invalidateQueries call: [ { "queryKey": [ "squad", 12 ] } ]  (expected "tournaments-manager", 101)
Number of calls: 1
```
No gate violations. No `## TDD Gate Compliance` fix-up needed.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Phase 98 is now 3/3 plans complete: CARD-20, STAT-17, and ROST-10 all `Complete` in
  `REQUIREMENTS.md`. Full frontend gate (`lint && test && build`) green (456 tests passing).
- Named residuals (squad removal, token-side key) recorded in `.planning/WINDOWS.md` (open, id 3) —
  visible at `/gsd-ship` time, not chased in this round.
- No blockers. Ready for `/gsd-verify-work 98` and `/gsd-discuss-phase 99` (Phase 99 — Position
  Vocabulary Reorder — has no `99-CONTEXT.md` yet, per this project's CLAUDE.md handoff rule).

## Self-Check: PASSED

- All 5 files-modified paths (per plan frontmatter) + this SUMMARY.md confirmed present on disk.
- All 4 task commits (`a1648202`, `6c8370de`, `89696d9f`, `834c062a`) confirmed in `git log --oneline --all`.
- All acceptance criteria for Task 2 re-verified via grep (see task_commit_protocol run above):
  `viewTournamentsManager` present ≥1 in `useMatchMutations.ts`, `queryKeys.matches.squad` present
  ≥1, zero raw `'player-view'` literals, exactly 1 `it(` block in the new test file, 4 occurrences
  of `viewTournamentsManager` in `queryKeys.test.ts`, zero files touched under `player-detail/` or
  `roster/`, zero spinner/skeleton/error-copy strings added.
- Plan-level `<verification>` re-run: `cd frontend && npm run lint && npm run test && npm run build`
  — all green (456 tests, 43 files, `tsc -b && vite build` clean).

---
*Phase: 98-player-card-mobile-polish*
*Completed: 2026-09-19*
