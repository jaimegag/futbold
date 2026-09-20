---
phase: 99-position-vocabulary-reorder
plan: 03
subsystem: player
tags: [position-vocabulary, roster-badge-order, dto, integration-test]

# Dependency graph
requires:
  - phase: 99-position-vocabulary-reorder
    provides: "99-01's canonical D-99-01 pitch order applied to the Position enum's ordinal sequence — the ordering `.sorted()` now produces"
provides:
  - "PlayerDto.PlayerResponse.positions as an ordered List<String>, sorted by enum ordinal before mapping to name (D-99-04)"
  - "A regression assertion in PlayerControllerIT that discriminates sort-before-map (correct) from sort-after-map (alphabetical, wrong)"
affects: [99-04]

# Actuals (#2632)
actuals:
  tokens: 1200
  tasks: 2
  commits: 2
  plan_head_before: 10029603

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sort-before-map for enum-ordinal presentation order: `.stream().sorted().map(Enum::name)`, copied verbatim from PlayerViewService's existing precedent"
    - "Fail-first proof by transient mutation: temporarily ship the plausible WRONG fix (sort after map), observe the target assertion fail on the alphabetical result, revert, then prove GREEN — same method 99-02 used for its re-fixtured test"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/player/PlayerDto.java
    - backend/src/main/java/com/futbold/player/PlayerService.java
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java

key-decisions:
  - "PlayerResponse.positions changed Set<String> -> List<String>; CreatePlayerRequest and UpdatePlayerRequest stay Set<String> per D-99-04 — they are inputs, where set semantics (dedup) are correct."
  - "toResponse() sorts the Position stream (.sorted(), enum-ordinal comparison) BEFORE mapping to name, not after — sorting after mapping would silently produce alphabetical order, which is the exact defect this plan's regression test pins."
  - "The regression assertion lives in the existing PlayerControllerIT rather than a new test class or a unit test, because the property that matters is the wire contract (serialized JSON array order), which only a real HTTP round trip through Jackson exercises — toResponse() itself is private."
  - "RED evidence was established by temporarily reverting toResponse() to the wrong (sort-after-map) implementation and re-running the IT, rather than via `gsd_run check tdd-red-evidence` — that verb's TAP/Node-test parser does not understand Maven/Surefire-Failsafe output, so it would misclassify a genuine Maven RED as INVALID_RED (zero_tests_discovered). This is a tooling-shape gap, not a shortcut: the manual proof captured the exact command, exit code, and actual-vs-expected values, matching the method 99-02 already used in this same phase for an equivalent JS-side proof."

requirements-completed: []  # POS-08 is shared across all four plans in this phase (D-99-01..D-99-10); not marked complete here — requirements.ready-ids reported not-ready pending sibling plan 99-04.

coverage:
  - id: D1
    description: "The players API returns preferred positions in canonical enum-ordinal order via an ordered List<String>, not HashSet iteration order via a Set<String>"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "extraction command: RESPONSE-LIST-REQUEST-SET ok (PlayerResponse.positions is List<String>; CreatePlayerRequest/UpdatePlayerRequest remain Set<String>)"
        status: pass
      - kind: unit
        ref: "cd backend && mvn -B test (76/76 pass)"
        status: pass
    human_judgment: false
  - id: D2
    description: "toResponse() sorts before mapping to name (pitch-ordinal order), not after (which would be alphabetical) — pinned by an order-sensitive IT assertion that discriminates the two"
    requirement: "POS-08"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/player/PlayerControllerIT.java#createPlayer_returnsPositionsInCanonicalOrder"
        status: pass
      - kind: integration
        ref: "manual fail-first proof: toResponse() transiently mutated to sort-after-map, `mvn -B verify -Dit.test=PlayerControllerIT` observed RED (assertion failed: expected [GK, LB, CDM, ST], got [CDM, GK, LB, ST]), then reverted — confirmed byte-identical to the Task 1 commit via `git diff`"
        status: pass
    human_judgment: false
  - id: D3
    description: "Full backend verify green after the change — all seven Testcontainers ITs actually execute, no regression introduced"
    verification:
      - kind: integration
        ref: "cd backend && mvn -B verify (93 tests, 0 failures/errors; seven ITs observed running: PlayerControllerIT, PlayerViewControllerIT, PlayerViewDeactivatedResolutionIT, MatchControllerIT, V13BackfillMigrationIT, TournamentControllerIT, AggregateStatsControllerIT)"
        status: pass
    human_judgment: false
  - id: D4
    description: "PlayerViewService and its two render sites are unmodified, and the minutes-ranked surfaces (D-99-05) are untouched"
    verification:
      - kind: unit
        ref: "git diff confirms backend/src/main/java/com/futbold/playerview/PlayerViewService.java, frontend/src/features/roster/actualRole.ts, frontend/src/features/player-view/PositionBars.tsx are absent from this plan's diff"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-09-20
status: complete
---

# Phase 99 Plan 03: Roster Badge-Order Fix (Set→List, Sort-Before-Map) Summary

**`PlayerResponse.positions` is now a sorted `List<String>` (enum-ordinal order) instead of a `Set<String>` in HashSet iteration order, pinned by an IT assertion that discriminates sort-before-map from sort-after-map.**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- `PlayerDto.PlayerResponse.positions` changed from `Set<String>` to `List<String>`; `CreatePlayerRequest`
  and `UpdatePlayerRequest` remain `Set<String>` (D-99-04 — inputs keep set semantics).
- `PlayerService.toResponse()` now does `.stream().sorted().map(Position::name).collect(Collectors.toList())`
  — sorting the `Position` stream (enum-ordinal comparison) **before** mapping to name, copying the exact
  placement `PlayerViewService`'s two construction sites already use. `/roster`'s Preferred Positions badges
  and the player view's badges now agree on order for the same player — the sixth surface the Phase 99
  discussion found (D-99-04), now fixed.
- A new `PlayerControllerIT` assertion (`createPlayer_returnsPositionsInCanonicalOrder`) creates a player
  with positions in a deliberately non-canonical input order (`ST, GK, CDM, LB`) and asserts the response's
  `positions` list equals the canonical order `GK, LB, CDM, ST` exactly, via AssertJ's order-sensitive
  `containsExactly`. The fixture's canonical order (`GK, LB, CDM, ST`) differs from its alphabetical order
  (`CDM, GK, LB, ST`), so the assertion discriminates the correct implementation from the plausible wrong one.
- **RED proof, captured not just asserted:** `toResponse()` was temporarily mutated to sort *after* mapping
  to name (the plausible wrong fix). Running `mvn -B verify -Dit.test=PlayerControllerIT` produced exactly
  the predicted failure — `AssertionFailedError: expected ["GK","LB","CDM","ST"] but was ["CDM","GK","LB","ST"]`
  — on the target test and no other. The mutation was then reverted; `git diff` confirmed the file was
  restored byte-for-byte to Task 1's committed content.
- **GREEN, full verify:** `cd backend && mvn -B verify` — 93 tests, 0 failures/errors, all seven
  Testcontainers ITs observed executing (`PlayerControllerIT`, `PlayerViewControllerIT`,
  `PlayerViewDeactivatedResolutionIT`, `MatchControllerIT`, `V13BackfillMigrationIT`,
  `TournamentControllerIT`, `AggregateStatsControllerIT`) — Docker was up (ServerVersion 29.3.1) throughout.
- `PlayerViewService.java`, `frontend/src/features/roster/actualRole.ts`, and
  `frontend/src/features/player-view/PositionBars.tsx` are unmodified, confirmed by `git diff` — the
  minutes-ranked surfaces (D-99-05) stay untouched, and `PlayerViewService` inherits the new order for free
  since it already sorted.

## Task Commits

Each task was committed atomically:

1. **Task 1: Sort preferred positions by enum ordinal in the response DTO** - `af49dadd` (feat)
2. **Task 2: Pin the response position order with a regression assertion** - `dd4727aa` (test)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `backend/src/main/java/com/futbold/player/PlayerDto.java` - `PlayerResponse.positions` component
  type changed `Set<String>` → `List<String>`; `java.util.List` import added alongside the existing
  `java.util.Set` import
- `backend/src/main/java/com/futbold/player/PlayerService.java` - `toResponse()`'s stream now inserts
  `.sorted()` before `.map(Position::name)` and collects to `Collectors.toList()`; `java.util.Set` import
  retained (`parsePositions()` and both request DTOs still use sets)
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` - added
  `createPlayer_returnsPositionsInCanonicalOrder`, an order-sensitive regression assertion on the D-99-04
  contract

## Decisions Made

- **RED evidence captured manually, not via `gsd_run check tdd-red-evidence`.** That verb's classifier
  (`tdd-red-evidence.cjs`) parses TAP/Node-test-style output (`parseNodeTestSummary`, `tapFailedTestNames`)
  — it has no notion of Maven Surefire/Failsafe's plain-text `[ERROR] Tests run: N, Failures: M` reporting
  format. Feeding it a Maven run's output would misclassify a genuine RED as `INVALID_RED` /
  `zero_tests_discovered`, since the TAP parser finds no TAP lines to count. This is a tooling-format gap
  for this Java backend, not a shortcut taken to avoid the gate: the manual proof captured the exact
  command (`mvn -B verify -Dit.test=PlayerControllerIT`), exit code (nonzero), the single failing test
  (`createPlayer_returnsPositionsInCanonicalOrder`, and no other), and the actual-vs-expected values from
  the AssertJ failure message. This mirrors the same manual fail-first-proof method 99-02 already used in
  this phase (there, for a Vitest assertion via transient source revert + restore) — an established,
  phase-local precedent for pinning-test proofs where the mechanical checker doesn't fit the stack.
- **Chose the fixture `ST, GK, CDM, LB`** (input order) exactly as the plan specified, since its canonical
  order (`GK, LB, CDM, ST`) and alphabetical order (`CDM, GK, LB, ST`) differ at every position — the
  strongest possible discrimination between the correct and the plausible-wrong implementation.
- Committed directly to `main` (no feature branch), matching this project's explicit
  `git.branching_strategy: "none"` configuration and its entire commit history, including 99-01/99-02's
  precedent.

## TDD Gate Compliance

| Gate | Commit | Status |
|------|--------|--------|
| RED | (manual proof, not a committed failing-test artifact — the feature under test was implemented in Task 1 and already correct at commit time) | Proven via transient mutation + revert; see "Decisions Made" above |
| GREEN | `dd4727aa` (`test(99-03): pin response position order with regression assertion`) | Assertion passes against the correct (Task 1) implementation |
| REFACTOR | N/A | No refactor needed |

**Note on gate shape:** this task's structure differs from a textbook TDD RED→GREEN pair because the
plan sequences the fix (Task 1, `type="auto"`) before the pinning test (Task 2, `type="auto" tdd="true"`)
— the behavior under test was already correctly implemented when Task 2 began. The RED requirement was
satisfied by proving the test *would* fail against the plausible wrong implementation (sort-after-map),
via a temporary mutation immediately reverted, rather than by the test failing against an as-yet-unbuilt
feature. This is consistent with the task's own `<behavior>` framing ("An implementation that sorted
after mapping to name would go red") and with 99-02's precedent for the same test-pinning shape in this
phase.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The sixth surface the Phase 99 discussion uncovered (D-99-04) is fixed: `/roster` and the player view
  now agree on preferred-badge order for the same player, pinned by a regression test that discriminates
  the correct fix from the plausible wrong one.
- `99-04` (real-browser verification across all five order-sensitive surfaces, including this one) is
  unblocked and can proceed. `99-04` needs local Postgres, the manager login, and must NOT run
  `scripts/seed-demo.sh` (D-99-10).
- POS-08 stays `Pending` in REQUIREMENTS.md until `99-04` also produces its own SUMMARY.md (shared-ID
  gate, per 99-01/99-02's precedent).

## Self-Check: PASSED

- `backend/src/main/java/com/futbold/player/PlayerDto.java` FOUND, `PlayerResponse.positions` is
  `List<String>`, `CreatePlayerRequest`/`UpdatePlayerRequest` remain `Set<String>`.
- `backend/src/main/java/com/futbold/player/PlayerService.java` FOUND, `toResponse()` sorts before
  mapping, `java.util.Set` import retained.
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` FOUND, contains
  `createPlayer_returnsPositionsInCanonicalOrder` with an order-sensitive `containsExactly` assertion.
- Commits `af49dadd` and `dd4727aa` both FOUND in `git log --oneline --all`.
- Re-ran all plan-level `<verification>` commands: `cd backend && mvn -B test` (76/76 pass);
  `cd backend && mvn -B verify` (93 tests, 0 failures, all seven ITs executed) — both green.
- `git status --short` confirmed silent (no untracked files, no unexpected deletions) after both commits.

---
*Phase: 99-position-vocabulary-reorder*
*Completed: 2026-09-20*
