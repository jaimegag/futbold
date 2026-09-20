---
phase: 100-filter-defaults-roster-ordering
plan: 01
subsystem: ui
tags: [react, tanstack-query, vitest, filter-controls, shadcn-select]

# Dependency graph
requires:
  - phase: 92-stats-page-defaults-mobile-readability
    provides: "defaultTournamentSelection (active-flag-else-newest helper), StatsPage's target order/default"
  - phase: 98-player-card-mobile-polish
    provides: "player-scoped tournaments query (findByPlayerSquadMembership) both filter controls seed from"
provides:
  - "STATS_FILTER_OPTIONS — the single ordered three-way filter option list, imported by /cards and the trading card"
  - "/cards tab bar and the trading card's Select in agreement with StatsPage.tsx's order (By Tournament, By Season, All Time) and default (by-tournament)"
  - "Both surfaces preselect the active-flagged tournament (else newest reachable) via the shared defaultTournamentSelection helper"
  - "Both surfaces fall back to the All Time tab when their tournament list resolves successfully to empty"
affects: [cards, player-detail, stats]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
actuals:
  tokens: 5823
  tasks: 3
  commits: 5

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Shared ordered-option constant (STATS_FILTER_OPTIONS) mirroring the POSITIONS convention in types/player.ts — extract only the drifted piece (order), not the whole duplicated component"
    - "isSuccess-gated one-shot fallback effect (never a loading flag or bare length check) so an empty-but-still-resolving list never triggers early, and a genuine fetch error is never masked"

key-files:
  created:
    - frontend/src/lib/statsFilterOptions.ts
  modified:
    - frontend/src/features/cards/CardsPage.tsx
    - frontend/src/features/cards/CardsPage.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "D-100-01/D-100-02 (from 100-CONTEXT.md): order is By Tournament, By Season, All Time; default tab is by-tournament — both override the as-written CARD-21/CARD-22 text, matching StatsPage.tsx exactly"
  - "D-100-03/D-100-04: reused defaultTournamentSelection as-is for both surfaces rather than re-deriving fallback logic — the helper's find(isActive) ?? list[0] already implements the player-scoped fallback (D-100-04) for free against an already player-scoped query"
  - "D-100-05: All-Time fallback implemented as a third one-shot ref per file, gated on the tournaments query's isSuccess (not loading/length), and added to PlayerTradingCard's WR-01 per-player reset so a second player is never stranded on a prior player's fallback tab"
  - "D-100-06: extracted ONLY the ordered option list into frontend/src/lib/statsFilterOptions.ts; CardsPage.tsx and PlayerTradingCard.tsx stay fully separate components (CARD-F1 remains deferred)"

patterns-established:
  - "Empty-list-to-different-tab fallback: a dedicated one-shot ref + effect gated on the query's own isSuccess flag, sibling to the existing seed-once effects, never a new render branch"

requirements-completed: [CARD-21, CARD-22]

coverage:
  - id: D1
    description: "/cards tab bar reads By Tournament, By Season, All Time in that DOM order and opens on By Tournament against a non-empty tournament list"
    requirement: "CARD-21"
    verification:
      - kind: unit
        ref: "CardsPage.test.tsx#renders the three tabs in DOM order By Tournament, By Season, All Time"
        status: pass
      - kind: unit
        ref: "CardsPage.test.tsx#opens on By Tournament with exactly one tab aria-pressed=true against a non-empty tournament list"
        status: pass
    human_judgment: false
  - id: D2
    description: "The trading card's uncontrolled Select offers the same order and opens on By Tournament, under both a manager session and a token"
    requirement: "CARD-22"
    verification:
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#renders the three Select options in DOM order By Tournament, By Season, All Time — manager mode"
        status: pass
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#opens with By Tournament selected on the closed trigger and exactly one option selected — manager mode"
        status: pass
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#renders the same option order and default under a token (non-manager) session"
        status: pass
    human_judgment: false
  - id: D3
    description: "/cards preselects the active-flagged tournament out of three (not tournaments[0]) via the shared defaultTournamentSelection helper"
    requirement: "CARD-21"
    verification:
      - kind: unit
        ref: "CardsPage.test.tsx#preselects the active-flagged tournament out of three, not tournaments[0]"
        status: pass
    human_judgment: false
  - id: D4
    description: "The card preselects the first entry of a player-scoped tournament list with no active-flagged tournament (D-100-04)"
    requirement: "CARD-22"
    verification:
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#preselects the first entry of a player-scoped list with no active-flagged tournament"
        status: pass
    human_judgment: false
  - id: D5
    description: "Both surfaces fall back to the All Time tab when their tournament list resolves successfully to empty; the card additionally renders no tournament dropdown in that state"
    requirement: "CARD-21, CARD-22"
    verification:
      - kind: unit
        ref: "CardsPage.test.tsx#falls back to the All Time tab when the tournament list resolves successfully to empty"
        status: pass
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#falls back to the All Time tab and renders no tournament dropdown on an empty player-scoped list"
        status: pass
    human_judgment: false
  - id: D6
    description: "StatsPage.tsx (the oracle for order/default/helper) is provably unmodified by this plan"
    verification:
      - kind: other
        ref: "git rev-parse HEAD:frontend/src/features/stats/StatsPage.tsx == 6a1e5e88b6f8fa0ff1bd15e48d5bb2a1ef2413e2 (unchanged before/after)"
        status: pass
    human_judgment: false

duration: ~19min
completed: 2026-09-20
status: complete
---

# Phase 100 Plan 01: Filter Order/Default Alignment & Tournament Preselection Summary

**CardsPage's tab bar and the trading card's Select both now source their option order from one shared `STATS_FILTER_OPTIONS` module, default to By Tournament, preselect the active-flagged tournament via the existing `defaultTournamentSelection` helper, and fall back to All Time when their tournament list resolves empty — matching `/stats`'s unmodified reference implementation exactly.**

## Performance

- **Duration:** ~19 min
- **Started:** 2026-09-20T22:20:01Z (approx, from STATE.md session timestamp)
- **Completed:** 2026-09-20T22:38:56Z
- **Tasks:** 3 (1 tracer, 2 TDD)
- **Files modified:** 5 (1 created, 4 modified)

## Accomplishments

- Created `frontend/src/lib/statsFilterOptions.ts` exporting `STATS_FILTER_OPTIONS` — the single ordered three-way filter list (By Tournament, By Season, All Time) — now imported by both `CardsPage.tsx` and `PlayerTradingCard.tsx`, replacing two independently hand-rolled arrays
- `/cards` tab bar and the trading card's uncontrolled `Select` both default to `by-tournament` (were `all-time`), matching `StatsPage.tsx`
- Both surfaces preselect the active-flagged tournament (else the newest reachable one) via `defaultTournamentSelection`, imported cross-feature from `StatsPage.tsx` with no import cycle introduced (confirmed by grep before commit)
- Both surfaces fall back to the All Time tab, one-shot and `isSuccess`-gated, when their tournament list resolves successfully to empty — reaching a brand-new team with no tournaments and a squad player with no appearances yet, without masking a genuine fetch error
- All four D-100-13 filter behaviours pinned in vitest across both files; `StatsPage.tsx` provably unmodified (`git rev-parse` hash check)

## Task Commits

Each task was committed atomically (Tasks 2 and 3 are `tdd="true"`, so each produced a RED test commit + a GREEN implementation commit):

1. **Task 1: `/cards` tab bar order and default (CARD-21, tracer)** — `abbb483d` (feat)
2. **Task 2 RED: failing test for CARD-22 Select order/default** — `9fe00e8e` (test)
2. **Task 2 GREEN: trading card Select order and default** — `c36fc633` (feat)
3. **Task 3 RED: failing tests for tournament preselection and All-Time fallback** — `232657ad` (test)
3. **Task 3 GREEN: tournament preselection via shared helper + fallback** — `5df65194` (feat)

**Plan metadata:** commit follows this SUMMARY.

_TDD tasks (2, 3) each produced test → feat; neither needed a REFACTOR commit — both implementations were already minimal._

## TDD Gate Compliance

Both `type="auto" tdd="true"` tasks (Task 2, Task 3) completed the full RED → GREEN cycle:

| Task | RED commit | GREEN commit | REFACTOR | RED evidence |
|------|-----------|---------------|----------|---------------|
| Task 2 (CARD-22) | `9fe00e8e` | `c36fc633` | not needed | `RED_EVIDENCE_OK` — target test "renders the three Select options in DOM order By Tournament, By Season, All Time — manager mode" failed on assertion (exit 1, 3/20 failing as anticipated), verified via `gsd_run check tdd-red-evidence` |
| Task 3 (preselection + fallback) | `232657ad` | `5df65194` | not needed | `RED_EVIDENCE_OK` — target test "preselects the active-flagged tournament out of three, not tournaments[0]" failed on assertion (exit 1, 5/10 failing as anticipated), verified via `gsd_run check tdd-red-evidence` |

Both RED evidence records were built from real `vitest --reporter=tap-flat` runs (vitest's default nested TAP reporter does not parse with the node-test-oriented `tapFailedTestNames`/`parseNodeTestSummary` helpers; `tap-flat` produces the flat `not ok N - <full path>` shape those helpers require, with a `# tests`/`# pass`/`# fail` summary footer computed from the real output and appended, since vitest's TAP output carries no such footer natively). Records were written to the session scratchpad, never the repo, per CLAUDE.md's scratch-file rule.

## Files Created/Modified

- `frontend/src/lib/statsFilterOptions.ts` — new: `STATS_FILTER_OPTIONS`, the single ordered three-way filter option list (D-100-06)
- `frontend/src/features/cards/CardsPage.tsx` — tab bar maps `STATS_FILTER_OPTIONS`; default tab `by-tournament`; tournament seeding via `defaultTournamentSelection`; new `isSuccess`-gated All-Time fallback effect
- `frontend/src/features/cards/CardsPage.test.tsx` — CARD-21 DOM-order/default tests; active-flag preselection test; empty-list fallback test
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — `SelectItem`s map `STATS_FILTER_OPTIONS`; default tab `by-tournament`; tournament seeding via `defaultTournamentSelection`; new third one-shot ref for the All-Time fallback, added to the WR-01 per-player reset
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — CARD-22 option-order/default tests (manager + token); player-scoped preselection and empty-list fallback tests; race-condition fixes to 6 pre-existing tests (see Deviations)

## Decisions Made

- Reused `defaultTournamentSelection` from `StatsPage.tsx` as a cross-feature import in both files rather than relocating it — matches D-100-06's "worth a deliberate choice, not an accident" framing; confirmed no import cycle via grep before committing
- Confirmed (per PATTERNS.md's flagged insight) that D-100-04's per-player active-flag fallback needs zero new logic beyond calling the existing helper against the already player-scoped tournaments query — verified against the live helper body rather than assumed
- The All-Time fallback is implemented as its own one-shot ref/effect pair per file, sibling to the existing seed-once idiom, gated on the query's `isSuccess` (never a loading flag or bare length check) so it cannot fire against a still-empty pre-fetch array and cannot mask the `tournamentsError` branch

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 — Test correctness] Reconciled two Task 2 tests whose empty-tournaments setup conflicted with Task 3's (correctly implemented) All-Time fallback**
- **Found during:** Task 3, after implementing the fallback and re-running the full `PlayerTradingCard.test.tsx` suite
- **Issue:** Task 2's two new tests ("opens with By Tournament selected...", "renders the same option order and default under a token...") asserted the closed trigger reads `By Tournament` against an EMPTY tournaments list (the module's default mock). Once Task 3's All-Time fallback correctly implements D-100-05, an empty list now legitimately lands on `All Time`, so these two assertions became false — not because the implementation regressed, but because Task 2's own tests encoded a default-tournaments-list assumption that D-100-05 (implemented one task later, in the same file) was always going to invalidate.
- **Fix:** Both tests now mock a single non-empty tournament so they test the intended by-tournament-default behavior without being caught by the (separately and correctly tested) All-Time fallback.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
- **Verification:** Full `PlayerTradingCard.test.tsx` suite green (22/22)
- **Committed in:** `5df65194` (Task 3 GREEN commit)

**2. [Rule 1 — Test correctness] Fixed 6 pre-existing tests that assumed synchronous settling on the old `all-time` default**
- **Found during:** Task 3, same full-suite re-run
- **Issue:** `BUG-05`'s "applies opacity-50..." test and 5 `SHARE-01` export-flow tests seeded a `card-stats` cache entry keyed to `'all-time'` and asserted export-button state / clicked the export button immediately after the button first appeared in the DOM. Before this phase, the uncontrolled default was `'all-time'` from the very first render, so the cache hit and the button's enabled state were available synchronously. With the by-tournament default now genuinely async (it must wait for the empty-tournaments query to resolve before the All-Time fallback effect fires), there is a real, correct, brief window where the export button is disabled. `findByRole` resolves as soon as the button node exists (regardless of its disabled attribute), so `fireEvent.click` and synchronous `expect(button.disabled)` assertions raced ahead of the fallback settling.
- **Fix:** Each affected assertion/click now `await waitFor(() => expect(button.disabled).toBe(false))` (or wraps the assertion itself in `waitFor`) before proceeding. No production behavior changed — only the tests' stale synchronous-render assumption.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
- **Verification:** Full `PlayerTradingCard.test.tsx` suite green (22/22); full frontend suite green (466/466, `--no-file-parallelism`)
- **Committed in:** `5df65194` (Task 3 GREEN commit)

**3. [Rule 1 — Plan verify text gap] Task 2's `<verify>` block lacked the "known-red" carve-out Task 1's had**
- **Found during:** Task 2 GREEN implementation
- **Issue:** Task 1's tracer `<verify>` explicitly named the class of tests expected to go red as a consequence of the default-tab change (to be repaired by Task 3). Task 2's `<verify>` for `PlayerTradingCard.test.tsx` had no equivalent carve-out, so its literal `fails_when: ... any failed count` was briefly violated by 7 tests (the same class of fallout, on the same file, for the same reason) between the Task 2 GREEN commit and Task 3's fallback landing.
- **Fix:** No code fix needed — this was a plan-authoring gap, not a defect. The 7 tests were left red at the Task 2 commit (documented in that commit's message) and resolved by Task 3, exactly mirroring how Task 1 explicitly anticipated the same pattern for `CardsPage.test.tsx`. All tests are green as of the final Task 3 commit.
- **Files modified:** none (documentation of the deviation only)
- **Verification:** Full test suite green as of `5df65194`
- **Committed in:** documented in `c36fc633`'s commit message; resolved in `5df65194`

---

**Total deviations:** 3 (2 test-correctness fixes, 1 plan-verify-text gap noted and resolved by the following task as designed)
**Impact on plan:** No scope creep — all three are direct, necessary consequences of correctly implementing D-100-05's async All-Time fallback, exactly the same class of fallout Task 1 explicitly anticipated for `CardsPage.test.tsx`. Final state: all 466 frontend tests green, lint clean, build clean, oracle file unmodified.

## Issues Encountered

None beyond the deviations documented above.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Plan 01 (Wave 1) complete. Per `100-CONTEXT.md`/ROADMAP, Plan 02 (also Wave 1, disjoint `files_modified` — the roster ordering work, ROST-11) can run independently; Plan 03 (Wave 2) depends on both finishing.
- `StatsPage.tsx` remains untouched and continues to serve as the oracle for order/default/`defaultTournamentSelection`.
- `defaultTournamentSelection` now has two additional cross-feature consumers (`CardsPage.tsx`, `PlayerTradingCard.tsx`) beyond `StatsPage.tsx` itself — relevant context for anyone touching that helper or considering CARD-F1's eventual collapse of the two duplicated filter implementations.
- No blockers.

## Self-Check: PASSED

- All created/modified files verified present on disk (`frontend/src/lib/statsFilterOptions.ts`, `CardsPage.tsx`, `CardsPage.test.tsx`, `PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`)
- All 5 task commit hashes verified present in `git log --oneline --all` (`abbb483d`, `9fe00e8e`, `c36fc633`, `232657ad`, `5df65194`)
- All acceptance criteria for Tasks 1–3 re-verified: grep checks for `STATS_FILTER_OPTIONS`, `useState<Tab>('by-tournament')`, `defaultTournamentSelection`, no leftover `String(tournaments[0]...)`, WR-01 reset resets 3 refs, no `features/stats` back-import
- Plan-level `<verification>` re-run: `npm run lint` exit 0; `npm run test -- --no-file-parallelism` 466/466 passed across 43 files; `npm run build` exit 0, no `error TS`; `git rev-parse HEAD:frontend/src/features/stats/StatsPage.tsx` == `6a1e5e88b6f8fa0ff1bd15e48d5bb2a1ef2413e2` (oracle unmodified)

---
*Phase: 100-filter-defaults-roster-ordering*
*Completed: 2026-09-20*
