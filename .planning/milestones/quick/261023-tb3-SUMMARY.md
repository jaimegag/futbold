---
phase: quick-261023-tb3
plan: 01
subsystem: backend-tests
tags: [test, integration-test, roster, docs]
status: complete
milestone_context: "v6.0 — after the v6.0 re-audit (passed, 2026-10-24), before the v6.0 close"
requirements: [ROST-25]
key-files:
  created:
    - backend/src/test/java/com/futbold/player/PlayerLastSeasonTieBreakIT.java
  modified:
    - CLAUDE.md
    - .planning/phases/124-roster-rework/124-VERIFICATION.md
    - .planning/phases/125-railway-teardown-paused-docs/125-VERIFICATION.md
    - .planning/v6.0-MILESTONE-AUDIT.md
actuals:
  tasks: 3
plan_head_before: 46230fbc
---

# Quick 261023-tb3: close the v6.0 audit's last two code-side items Summary

The v6.0 re-audit's items 2 and 3 are closed, on operator request. A new IT pins the Phase 127
tie-break, and 124-VERIFICATION's `verified:` timestamp now reads true UTC. The Railway billing
check (item 1) is dated 2026-10-28 and stays a pending todo.

## Commits

`git log --grep quick-261023-tb3` is complete for this task. The id was minted before the first commit.

- `ad22cc7e` test(quick-261023-tb3): pin the 127 last-season minutes tie-break by position code
- `2441aaef` docs(quick-261023-tb3): ten ITs in CLAUDE.md; 124 verified timestamp to true UTC
- plus the closing docs commit carrying this summary, the 125 re-verification and the audit update

## Task 1: tie-break IT (127 backstop truth 12)

`PlayerRepository.findSeasonPositionMinutes` orders `SUM(minutes) DESC, position`.
`deriveActualRoles` sorts stably and keeps three, so at a tie the query's order decides which
position gets a badge. No fixture exercised that before; the manager accepted it at 127-UAT test 2.

`PlayerLastSeasonTieBreakIT` seeds one 2025-26 player with CB 30 and ST/LB/GK 20 each, inserted
against code order. It asserts `GET /api/players/{id}` returns `CB, GK, LB, ST`.

- Green: 1/1.
- Red, with the tiebreak flipped to `position DESC`: fails, actual `CB, ST, LB, GK`.
- Red, with the tiebreak removed: fails, actual `CB, ST, GK, LB`.
- Green again after `git checkout` of the repository file.

**Why a new class.** The first attempt added the fixture to `PlayerControllerIT` (18/18 green, same
red-check). But that file is in the `covered_files` of the 123, 124, 127 and 128 verification
reports, so all four read `stale`. The operator chose a separate class over re-verifying four
phases. `PlayerControllerIT` is unchanged.

## Task 2: prose

- CLAUDE.md: "nine ITs" → "ten ITs", with `PlayerLastSeasonTieBreakIT` added to the list.
- 124-VERIFICATION `verified:` `2026-10-23T21:45:00Z` (local EDT labelled UTC) →
  `2026-10-24T01:45:00Z`. v3 never hashes a report into its own digest, so 124 stays `passed`.

## Task 3: 125 re-verification

CLAUDE.md is a covered file (and a deliverable) of Phase 125, so the CLAUDE.md edit made
125-VERIFICATION `stale`. Per CLAUDE.md § Verification fingerprints it was re-verified by
gsd-verifier, not recomputed. CLAUDE.md stays in its `covered_files`.
