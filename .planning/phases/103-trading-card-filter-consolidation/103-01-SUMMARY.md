---
phase: 103-trading-card-filter-consolidation
plan: 01
subsystem: ui
tags: [react, react-query, hooks, testing-library, stats-filter]

# Dependency graph
requires:
  - phase: 100-filter-defaults-roster-ordering
    provides: STATS_FILTER_OPTIONS (D-100-06), the CR-01/WR-01 fallback rule, the shared filter-order convergence
provides:
  - "useStatsFilterDefaults — the single shared seeding hook for the three-way stats filter"
  - "defaultTournamentSelection relocated to lib/statsFilterOptions.ts"
  - "StatsFilterTab type, StatsFilterDefaultsInput/StatsFilterDefaults interfaces"
affects: [player-detail, cards, stats, match]

# Actuals (#2632)
actuals:
  tokens: 11162
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Keyed one-shot refs (resetKey-based) instead of boolean seed guards for multi-entity seeding hooks"
    - "Render-phase state reset (React's documented 'adjusting state when a prop changes' pattern) instead of a trailing reset useEffect, to avoid effect-declaration-order bugs"

key-files:
  created:
    - frontend/src/lib/statsFilterOptions.test.ts
  modified:
    - frontend/src/lib/statsFilterOptions.ts
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/src/features/cards/CardsPage.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/stats/StatsPage.test.tsx
    - frontend/src/features/match/matchesFilter.ts
    - frontend/src/lib/queryKeys.ts

key-decisions:
  - "D-01/D-05/D-07 implemented as specified: one hook owns tab/selectedSeasons/selectedTournamentIds plus seeding, keyed to resetKey via a UNSEEDED sentinel; a resetKey change resets the whole filter (tab included) during render, before the fallback effect re-evaluates."
  - "D-02: defaultTournamentSelection moved to lib/statsFilterOptions.ts. StatsPage.tsx carried a transitional re-export through Task 1 only; Task 2 deleted it and repointed both remaining importers directly at lib."
  - "D-04: StatsPage renders its tab bar from STATS_FILTER_OPTIONS with byte-identical markup/classNames (no aria-pressed added) and now opens on All Time for a zero-tournament team — the phase's one deliberate user-visible change."
  - "WR-02/CARD-24 test harness deviated from the plan's literal 'pre-seed both players' construction: pre-seeding player 1's tournaments synchronously (via setQueryData before render) settles inside the single mount commit, where the pre-fix WR-01 reset effect ALSO always fires on mount and immediately re-clears the guard the same commit sets it — masking the defect entirely for the tournament-seeding axis. The harness was changed to defer player 1's tournaments behind a promise resolved in a separate commit (mirroring a real network fetch), which is what actually reproduces the WR-02 guard-stuck symptom. This is the harness fix the plan's own step 1 sanctions ('If either one passes, the harness is not reproducing the cached path, so fix the harness before continuing') — verified with the two failing assertion lines below."

requirements-completed: [CARD-23, CARD-24]

coverage:
  - id: D1
    description: "One shared useStatsFilterDefaults hook in lib/statsFilterOptions.ts owns the tab, season and tournament selection, one-time seeding, the D-100-05 empty-tournament fallback, and sortedSeasons — consumed by CardsPage, StatsPage and PlayerTradingCard, with no seeding code left in any of the three consumers (CARD-23)"
    requirement: CARD-23
    verification:
      - kind: unit
        ref: "frontend/src/lib/statsFilterOptions.test.ts#useStatsFilterDefaults (8 cases)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#StatsPage filter defaults (D-04, SC-2)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/cards/CardsPage.test.tsx (byte-unchanged, still green)"
        status: pass
    human_judgment: true
    rationale: "SC-2 (no user-visible regression on /cards, /stats, /players/:id) needs a real-browser re-check — jsdom cannot observe layout/styling equivalence. Queued as the Task 3 human-check for end-of-phase UAT."
  - id: D2
    description: "Switching the uncontrolled trading card (PlayerDetailPage) to a player whose data is already cached re-seeds that player's tournament default and resets the tab to By Tournament, proven by two tests that fail on the pre-fix card and pass after the fix (CARD-24, WR-02)"
    requirement: CARD-24
    verification:
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerTradingCard.test.tsx#PlayerTradingCard cached player switch (WR-02, CARD-24) (2 tests, red-checked)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A zero-tournament team's /stats page opens on All Time and shows stats instead of 'No filter selected' (D-04, the phase's one deliberate user-visible change)"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/StatsPage.test.tsx#StatsPage filter defaults (D-04, SC-2) > opens on All Time and shows stats when the tournament list resolves successfully to empty (D-04)"
        status: pass
    human_judgment: false

duration: ~25min
completed: 2026-09-23
status: complete
---

# Phase 103 Plan 1: Trading Card Filter Consolidation Summary

**One `useStatsFilterDefaults` hook (keyed one-shot refs, resetKey-based render-phase reset) replaces the three duplicated stats-filter seeding blocks and fixes a real cached-player-switch defect (WR-02/CARD-24), with `/stats` gaining the D-04 empty-tournament All Time fallback.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-09-23T03:37Z (session start)
- **Completed:** 2026-09-23T03:55Z
- **Tasks:** 3
- **Files modified:** 9 (1 created, 8 modified)

## Accomplishments

- `frontend/src/lib/statsFilterOptions.ts` now exports `STATS_FILTER_OPTIONS` (unchanged), `StatsFilterTab`, `defaultTournamentSelection` (moved from `StatsPage.tsx`, D-02), and the new `useStatsFilterDefaults` hook — the single shared owner of `tab`/`selectedSeasons`/`selectedTournamentIds`, their setters, one-time seeding, the D-100-05 empty-tournament → All Time fallback, and `sortedSeasons`.
- `PlayerTradingCard.tsx`, `CardsPage.tsx` and `StatsPage.tsx` each call the hook and carry zero seeding effects, guard refs, or local tab unions of their own. `PlayerTradingCard` passes `enabled: !isControlled` and a `resetKey` built from `token ?? 'manager'` + `:` + `playerId`; `CardsPage`/`StatsPage` pass neither, so they never reset (D-07).
- `StatsPage` now renders its tab bar from `STATS_FILTER_OPTIONS` (D-04) with byte-identical markup/classNames to before, and gains the empty-tournament fallback for the first time — a zero-tournament team lands on All Time instead of an inert By Tournament.
- WR-02/CARD-24 fixed: switching the uncontrolled card to a cached player re-seeds that player's tournament default and resets the tab to By Tournament, proven by two tests red-checked against the pre-fix card (see Deviations for the harness construction that was needed to actually reproduce the defect).
- 8-case `renderHook` contract test suite pins the hook's seeding, Clear-persistence (D-01), the CR-01 fallback guard (D-03), `enabled: false`, and the D-05/D-07 resetKey reset (including reset-to-empty-list and unchanged-key-never-resets).
- Two stale comments (`matchesFilter.ts`, `queryKeys.ts`) that pointed at the pre-move `StatsPage.tsx` location were repointed to `lib/statsFilterOptions.ts` — comment-only diffs.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end cached-player-switch fix through the shared hook, red-checked** - `a1d1c8e9` (feat)
2. **Task 2: /cards and /stats seed from the shared hook, /stats renders STATS_FILTER_OPTIONS (D-04)** - `88e1691c` (feat)
3. **Task 3: Pin the hook's contract, repoint stale comments, run the full frontend gate** - `704f41dd` (test)

_No plan-metadata commit yet — STATE.md/ROADMAP.md updates follow this SUMMARY._

## Files Created/Modified

- `frontend/src/lib/statsFilterOptions.ts` - the shared hook, moved `defaultTournamentSelection`, `StatsFilterTab`
- `frontend/src/lib/statsFilterOptions.test.ts` - 8-case `renderHook` contract suite (new)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - converted to the shared hook, `filterResetKey`
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` - WR-02/CARD-24 red-checked tests (additions only)
- `frontend/src/features/cards/CardsPage.tsx` - converted to the shared hook, no `resetKey`
- `frontend/src/features/stats/StatsPage.tsx` - converted to the shared hook, tab bar from `STATS_FILTER_OPTIONS`
- `frontend/src/features/stats/StatsPage.test.tsx` - repointed import, 3 new D-04/SC-2 tests
- `frontend/src/features/match/matchesFilter.ts` - comment repoint (no code change)
- `frontend/src/lib/queryKeys.ts` - comment repoint (no code change)

## Decisions Made

See `key-decisions` in frontmatter. The one notable in-flight decision: the WR-02/CARD-24 test harness needed to defer player 1's tournament data behind a promise (resolved in a separate render commit from mount) rather than pre-seeding it synchronously via `setQueryData`, because synchronous pre-seeding settles everything inside the single mount commit — where the pre-fix WR-01 reset effect ALSO always fires (on every mount, not just on a real `playerId`/`token` change) and immediately re-clears the guard the same commit's seed effect just set. This is exactly the harness-fix escape hatch the plan's own Task 1 step 5 names ("If either one passes, the harness is not reproducing the cached path, so fix the harness before continuing").

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Test construction] WR-02 test harness needed to defer player 1's data, not pre-seed it synchronously**

- **Found during:** Task 1, step 1 (writing the WR-02 tests against the unmodified card)
- **Issue:** The plan's literal instruction ("pre-seeds `queryKeys.players.viewTournamentsManager(1)` with `firstList`") produced a harness where BOTH players' tournament data were available synchronously at mount. Against the pre-fix card, this made Test A ("re-seeds the tournament selection...") pass even though the card was unmodified — the defect did not reproduce. Root cause: the pre-fix card's WR-01 reset effect (`useEffect(..., [token, playerId])`) fires on the VERY FIRST mount too (not just on a later `playerId`/`token` change), immediately after the seed effects in the same commit, which resets the boolean guards to `false` right after they were set `true`. Combined with `tournaments`'s reference changing on every player switch, this accidentally makes the pre-fix seed effect re-fire correctly on the switch commit for the tournament axis specifically — masking the very bug the test was written to catch.
- **Fix:** Deferred player 1's tournament fetch behind a manually-resolved promise (`resolveFirst`), settled via an explicit `act()` flush AFTER mount, in a commit separate from mount's own effects — the same shape a real network fetch produces. Player 2's data stays pre-cached (the actual WR-02 trigger condition: a switch TO an already-cached player). Verified empirically: with this harness, exactly Test A and Test B fail against the pre-fix card (`git stash push` on the card file), all 24 other tests in the file stay green, and both pass after the fix.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (test harness only, no production code affected)
- **Verification:** Red-checked twice — first against a synchronous-pre-seed harness (Test A passed unexpectedly, confirming the harness was wrong), then against the deferred-player-1 harness (both Test A and Test B failed as expected). Restored with `git stash pop`; stash list confirmed empty both before and after.
- **Failing assertion lines quoted (deferred-player-1 harness, pre-fix card):**
  - Test A: `AssertionError: expected 'Tournament Select one or more…' to contain 'Winter Cup'` (line 888 at the time of the red-check)
  - Test B: `AssertionError: expected 'All Time' to be 'By Tournament'` (line 909 at the time of the red-check)
- **Committed in:** `a1d1c8e9` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 test-construction fix, Rule 1 — no production code affected).
**Impact on plan:** The harness change was necessary to make the WR-02/CARD-24 regression tests actually exercise the code path they exist to prove; no scope creep, no behavior change beyond what the plan specified. The plan's own instructions explicitly anticipated and authorized this class of fix.

## Issues Encountered

None beyond the harness-construction issue documented above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Frontend gate is fully green: lint clean, 44 test files / 509 tests passed, `npm run build` clean (2,378 modules, no `error TS`).
- No commit in this plan touches `backend/`.
- Task 3's SC-2 real-browser re-check is recorded as a pending human-check, to be collected at end-of-phase UAT per `workflow.human_verify_mode: end-of-phase` (default, unset in `.planning/config.json`).
- `.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md` is deliberately left in `pending/` — per CLAUDE.md and this plan's `<output>` section, it is closed by hand only after `/gsd-verify-work 103` passes (this phase does not auto-close todos on the UAT-required path).
- No blockers for phase completion; awaiting orchestrator verification.

---
*Phase: 103-trading-card-filter-consolidation*
*Completed: 2026-09-23*

## Self-Check: PASSED

All 10 key files (9 code files + this SUMMARY.md) confirmed present on disk. All 3 task
commits (`a1d1c8e9`, `88e1691c`, `704f41dd`) confirmed in `git log`.
