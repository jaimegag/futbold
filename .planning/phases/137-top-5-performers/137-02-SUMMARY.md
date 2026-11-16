---
phase: 137-top-5-performers
plan: 02
subsystem: ui
tags: [browser-check, stats, top-performers, layout]

requires:
  - phase: 137-top-5-performers
    provides: five-place Top Scorers and Top Assisters cards (137-01)
provides:
  - Real-browser proof (STAT-24) that both five-place cards fit at 1280, 390 and 360px, collapsed and expanded
affects: [Phase 137 verification]

status: complete
commits: 1
plan_head_before: 1f25604a
plan_head_after: b53a5d1c

actuals:
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Same-origin iframe per width plus an in-realm measurement function (M), as in 131-BROWSER-CHECK"

key-files:
  created:
    - .planning/phases/137-top-5-performers/137-BROWSER-CHECK.md
  modified: []

key-decisions:
  - "No fix path: all six rows passed the step 5 rules, so TopPerformersTable.tsx is unchanged by this plan"
  - "Toggles were selected by an accessible name starting with 'Show', because the header user-menu button also carries aria-expanded. A first pass that clicked it was discarded and re-run"

patterns-established: []

requirements-completed: [STAT-24]
---

# Phase 137 Plan 02: STAT-24 browser check Summary

**Both five-place Top Performers cards measured in Chrome at 1280, 390 and 360px, collapsed and expanded, on synthetic futbold_demo data. Verdict: PASS.**

## Accomplishments

- Task 1 (headless executor):
  - Seeded `futbold_demo`, migrated it through the bound backend and applied the scratch top-up.
  - Proved the dataset shape by query (DATA_OK: goals 8x1, 6x1, 5x2, 3x1, 2x5, 1x1; assists 7x1, 4x2, 3x1, 2x4, 1x2) and confirmed the 36-character name (player id 4).
  - Wrote the M harness to `local/137/`.
- Task 2 (interactive session, Claude-in-Chrome):
  - Measured six rows. In every row:
    - pageOverX, cardOverX and cardRightOut are 0 or less.
    - nameOut is 0 or less, and toggleOut is negative.
    - clipped, overlap and ordinalOver are all 0.
    - All StyleSame flags are true.
    - places are exactly 1st-5th.
  - At 390px and 360px, each card truncates one name, with an ellipsis.
  - Wrote and committed `137-BROWSER-CHECK.md`, then tore down: both ports are free, `futbold_demo` is dropped and `local/137` is removed.

## Task Commits

- Task 1: no commit. It produced only gitignored scratch files under `local/137/`.
- Task 2: `b53a5d1c`, docs(137-02): record STAT-24 browser check of the five-place Top Performers cards.

## Verification

- Record verify: all six width and state pairs `ok`, then `RECORD-OK`. The seed scripts are unchanged from the phase base.
- Teardown verify: `TEARDOWN-OK` (futbold_demo absent, local/137 absent, no :8080 listener).

## Deviations from Plan

- **Rule 3 (environmental, no repo change):** `scripts/seed-demo.sh` could not create the database (role `futbold`: permission denied to create database). Task 1 ran the script's own printed fallback, `createdb -O futbold futbold_demo`, as the local superuser. The re-run seeded 19 players, 5 matches and 60 player_match_stats rows, as expected.
- The first measurement pass also toggled the header user menu, which carries `aria-expanded` too. That pass was discarded, the iframe was reloaded, and every recorded row comes from the re-run, which selected only the card toggles.

## Known Stubs

None.

## Threat Flags

None. Only layout facts were recorded: no player name, screenshot or DOM dump. /stats was opened only after the backend's datasource line read futbold_demo.

## Self-Check: PASSED
