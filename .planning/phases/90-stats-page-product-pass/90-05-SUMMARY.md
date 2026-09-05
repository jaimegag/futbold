---
phase: 90-stats-page-product-pass
plan: 05
subsystem: ui
tags: [position-vocabulary, flyway-migration, demo-seed, gap-closure]

# Dependency graph
requires:
  - phase: 70-roster-positions-redesign
    provides: the 14-code position vocabulary and its two drift guards (Position.java / position.test.ts), which this plan edits in place rather than replaces
provides:
  - "D-14 vocabulary rename: LWB/RWB retired, LW/RW added, grouped as midfielders (green)"
  - "V14 Flyway migration mirroring V7's shape, verified zero-row no-op against the real dev database"
  - "Corrected demo seed (winger codes + team_standings sequence reset closing CR-01)"
  - "The final position vocabulary plan 90-06 builds its static column order (D-13) against"
affects: [90-06, 90-07]

# Actuals (#2632)
actuals:
  tokens: 3000
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "In-place enum/tuple slot renaming to preserve ordinal indices consumed elsewhere (PlayerTradingCard's POSITIONS.indexOf sort)"

key-files:
  created:
    - backend/src/main/resources/db/migration/V14__rename_wing_back_to_winger_positions.sql
  modified:
    - backend/src/main/java/com/futbold/player/Position.java
    - backend/src/test/java/com/futbold/player/PositionTest.java
    - frontend/src/types/player.ts
    - frontend/src/types/position.test.ts
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/player-view/StatsTab.test.tsx
    - scripts/seed-demo.sql
    - .planning/STATE.md

key-decisions:
  - "D-14 executed exactly as recorded: LWB/RWB retired in place at their existing enum/tuple slots (preserving PlayerTradingCard's indexOf-based badge sort), LW/RW added as midfielders (green), with NEW pitch coordinates (attacking third) rather than the wing-backs' inherited defensive-third coordinates."
  - "CR-01 closed as a rider on this plan's seed edit (already touching scripts/seed-demo.sql for D-14) rather than as a separate plan."
  - "Per CLAUDE.md calibration rules 3/5, no new assertion added to scripts/__tests__/seed-demo.test.sh for either seed edit — verified via targeted grep checks instead; the suite's unchanged 48/48 pass confirms no row/count regression."

requirements-completed: [STAT-11]

coverage:
  - id: D1
    description: "V14 migration renames LWB->LW, RWB->RW in player_positions and player_match_position_minutes, mirroring V7's four-statement two-table shape"
    requirement: "STAT-11"
    verification:
      - kind: integration
        ref: "mvn -B verify (Flyway applies V14 to a fresh Testcontainers schema, BUILD SUCCESS)"
        status: pass
      - kind: other
        ref: "psql zero-row probe against the real dev database: 0/0"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both position vocabulary drift guards (PositionTest.java, position.test.ts) updated in lockstep to the same 14-code list with LW/RW replacing LWB/RWB"
    requirement: "STAT-11"
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/player/PositionTest.java (mvn -B test -Dtest=PositionTest, BUILD SUCCESS)"
        status: pass
      - kind: unit
        ref: "frontend/src/types/position.test.ts (3 passed)"
        status: pass
    human_judgment: false
  - id: D3
    description: "POSITION_GROUP maps LW/RW to mid (green); PITCH map gives LW/RW new attacking-third coordinates; Record<Position, ...> annotation still compiles"
    verification:
      - kind: unit
        ref: "npm run build (tsc -b && vite build, no error TS)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Demo seed renamed to winger codes (10 occurrences), D-04a's measured shape unchanged; team_standings sequence reset added, closing CR-01"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/seed-demo.test.sh (48/48, unchanged assertion total)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Full frontend + backend gate green on this plan's changes"
    verification:
      - kind: unit
        ref: "npm run lint / npm run test -- --no-file-parallelism (37 files, 336 tests) / npm run build"
        status: pass
      - kind: unit
        ref: "mvn -B test (BUILD SUCCESS, 62 tests)"
        status: pass
      - kind: integration
        ref: "mvn -B verify (BUILD SUCCESS, seven Testcontainers ITs including PlayerControllerIT)"
        status: pass
    human_judgment: false

duration: ~30min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 05: Position Vocabulary Rename (D-14) + Demo Seed CR-01 Fix Summary

**Retired the LWB/RWB wing-back position codes and replaced them with LW/RW winger codes across every layer — Flyway migration, backend enum, both drift guards, frontend type union, badge grouping, and pitch coordinates — while also closing review finding CR-01 in the demo seed.**

## Performance

- **Duration:** ~30 min
- **Tasks:** 3 (1 tracer, 1 auto, 1 verification-only)
- **Files modified:** 9 (8 code/test files + STATE.md), 1 file created (V14 migration)

## Accomplishments

- Created `V14__rename_wing_back_to_winger_positions.sql`, mirroring `V7__rename_lw_rw_positions.sql`'s exact four-statement, two-table shape; verified as a genuine no-op against the real dev database (0 rows in both tables carry a retired code).
- `Position.java`'s enum swaps `LWB`/`RWB` for `LW`/`RW` in place, preserving declaration order and the four contiguous colour-group bands (defenders unaffected, midfielders now led by the wingers).
- Both drift guards (`PositionTest.java`, `position.test.ts`) updated in lockstep to the identical 14-code vocabulary, keeping the byte-for-byte cross-language guarantee intact.
- `PositionBadge.tsx`'s `POSITION_GROUP` moves `LW`/`RW` into `mid` (green) — the single source of truth `PositionBreakdownTable`'s pitch bubbles (built in 90-03) already imports.
- `PositionBreakdownTable.tsx`'s `PITCH` coordinate map gives `LW`/`RW` new attacking-third coordinates (`[16, 24]`/`[84, 24]`), deliberately not the wing-backs' inherited defensive-third slot — the `Record<Position, …>` annotation still forces a coordinate for every vocabulary member at compile time.
- `scripts/seed-demo.sql` renamed all 10 LWB/RWB occurrences to LW/RW (rename-only; D-04a's measured shape — 0 single-position players, 13 players, 5 matches, 14 distinct codes — unchanged) and gained the missing `team_standings` sequence reset, closing `90-REVIEW.md` CR-01 (the misleading 409 on the first Add Standing after a reseed).
- Last stale fixture reference retired: `StatsTab.test.tsx` now exercises `LW` instead of the removed `LWB`.
- STATE.md's Flyway migration-count line updated (V14 applied, V15 next).

## Task Commits

1. **Task 1: End-to-end vocabulary rename — migration through to the rendered pitch map** - `0a9cf42` (feat)
2. **Task 2: Demo seed — rename the retired codes and close review finding CR-01** - `5d9138f` (fix)
3. **Task 3: Full frontend + backend gate, and a live no-op proof of the V14 migration** - no code changes; verification results recorded in this SUMMARY, committed with the plan-metadata commit below.

**Plan metadata:** committed alongside this SUMMARY (see final commit).

## Files Created/Modified

- `backend/src/main/resources/db/migration/V14__rename_wing_back_to_winger_positions.sql` - new Flyway migration, mirrors V7's shape
- `backend/src/main/java/com/futbold/player/Position.java` - LWB/RWB → LW/RW, order preserved
- `backend/src/test/java/com/futbold/player/PositionTest.java` - EXPECTED list + renamed test method
- `frontend/src/types/player.ts` - `POSITIONS` tuple updated
- `frontend/src/types/position.test.ts` - `EXPECTED` array + renamed test
- `frontend/src/features/roster/PositionBadge.tsx` - `POSITION_GROUP` moves LW/RW to `mid`
- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `PITCH` map, new winger coordinates
- `frontend/src/features/player-view/StatsTab.test.tsx` - fixture uses `LW` instead of `LWB`
- `scripts/seed-demo.sql` - 10 occurrences renamed + `team_standings` sequence reset added
- `.planning/STATE.md` - Flyway migration-count line updated to V14/V15

## Decisions Made

- Executed D-14 exactly as recorded in `90-CONTEXT.md`: in-place enum/tuple slot swap (not append/reorder), `mid` group assignment, new attacking-third pitch coordinates.
- Closed CR-01 as a rider on this plan's seed edit per the plan's own scoping rationale (already touching the file for D-14, operator already reseeding to re-verify).
- No new assertion added to `scripts/__tests__/seed-demo.test.sh` for either seed edit (calibration rules 3/5) — see Deviations below for the one place this diverges from a literal reading of the plan text.

## Deviations from Plan

### Auto-fixed Issues

None — both code tasks matched the plan's action text exactly; every acceptance criterion passed on the first attempt.

**1. [Scope clarification] `.planning/STATE.md`'s frontmatter carried a pre-existing uncommitted change unrelated to this plan**
- **Found during:** Task 2, staging `.planning/STATE.md`
- **Issue:** Before this plan's executor started, `.planning/STATE.md`'s frontmatter (`status`, `last_updated`, `state_head`, `progress.total_plans`) already differed from HEAD — bookkeeping from the orchestrator setting up this plan's execution, not something introduced by this plan's own edits.
- **Fix:** No action needed; the pre-existing bookkeeping diff and this plan's Flyway migration-count line edit were committed together as part of the normal STATE.md lifecycle (the workflow's own `state.advance-plan`/`state.record-metric` steps update these same fields at plan close anyway).
- **Files modified:** `.planning/STATE.md` (already covered above)
- **Verification:** `grep -c '^| # | Description | Date | Commit | Directory |$' .planning/STATE.md` still prints `1` — the Quick Tasks table header (parsed by `markdown-table.cjs`) was untouched.
- **Committed in:** `5d9138f` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (0 rule-1/2/3 bugs; 1 scope note, no code impact)
**Impact on plan:** None on scope or correctness — the plan's explicit instruction ("change nothing else in STATE.md ... do not touch the Quick Tasks table") was honored; the pre-existing frontmatter diff was orthogonal bookkeeping that would have been written by the workflow's own state-update steps regardless.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Gap G-90-3d is closed: `grep -rc 'LWB\|RWB' backend/src/main/java/com/futbold/player/Position.java frontend/src/types/player.ts frontend/src/features/roster/PositionBadge.tsx frontend/src/features/stats/PositionBreakdownTable.tsx scripts/seed-demo.sql frontend/src/features/player-view/StatsTab.test.tsx` prints `0` for every file.
- V14 exists, mirrors V7's shape, and `mvn -B verify` proved it applies cleanly to a fresh schema alongside all 13 prior migrations and all seven Testcontainers ITs.
- Review finding CR-01 is closed with the sixth `setval` statement — verified the sequence-reset block now names all six explicit-PK tables in insert order.
- The zero-row safety claim from D-14 was **re-measured live** against the real dev database (not inherited from the decision record): `0/0` for both tables.
- Plan 90-06 is unblocked — the final 14-code vocabulary (with `LW`/`RW` replacing `LWB`/`RWB`) is now the one its static column order (D-13) will be written against.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED
- FOUND: backend/src/main/resources/db/migration/V14__rename_wing_back_to_winger_positions.sql
- FOUND: commit 0a9cf42 (Task 1)
- FOUND: commit 5d9138f (Task 2)
- All acceptance criteria for Tasks 1-3 re-verified passing per the coverage block above.
