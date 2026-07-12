---
phase: 63-league-standings-first-reorder
plan: 01
subsystem: frontend
tags: [tournament, ux, reorder, standings]
requires: []
provides:
  - "LEAGUE tournament detail renders League Standings above Matches"
  - "TournamentDetailPage RTL section-order regression lock"
affects:
  - frontend/src/features/tournament/TournamentDetailPage.tsx
tech-stack:
  added: []
  patterns:
    - "RTL section-order assertion via compareDocumentPosition + DOCUMENT_POSITION_FOLLOWING"
    - "Page-level test harness: mock router/APIs/child-components, QueryClientProvider wrapper"
key-files:
  created:
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  modified:
    - frontend/src/features/tournament/TournamentDetailPage.tsx
decisions:
  - "D-01/D-03: LEAGUE standings relocated ahead of the shared Matches div, gated only on format (no data-conditional branch)"
  - "D-02: CUP order left untouched (Matches then Cup Bracket)"
  - "D-05: Matches empty-state copy simplified to 'No matches in this tournament yet.'"
metrics:
  duration: ~10m
  completed: 2026-07-08
requirements: [UX-08]
---

# Phase 63 Plan 01: League Standings-First Reorder Summary

Pure section reorder in `TournamentDetailPage.tsx` so LEAGUE tournaments lead with the League Standings table above Matches (CUP order unchanged), plus a copy cleanup and a new RTL regression test locking section order for both formats.

## What Was Built

- **Task 1 — Reorder + copy (commit c00578c):** Relocated the `{tournament.format === 'LEAGUE' && (...)}` standings block to render immediately before the shared Matches `<div>`. Markup, headings, gating condition, spacing classes, and `LeagueStandingsTable` props moved verbatim. CUP-gated Cup Bracket block left in place, so CUP order stays Matches → Cup Bracket. Simplified the Matches empty-state hint from `No matches in this tournament yet. Create matches from the Matches tab.` to `No matches in this tournament yet.` (D-05).
- **Task 2 — Regression test (commit 6a31a10):** New `TournamentDetailPage.test.tsx` mirroring the `PlayerDetailPage.test.tsx` harness (mocked `react-router-dom`, `@/api/tournaments`, `@/api/matches`, `@/hooks/useCanWrite`, and stubbed `LeagueStandingsTable`/`CupBracketSection`). Two tests: LEAGUE asserts "League Standings" heading precedes "Matches" via `compareDocumentPosition`; CUP asserts "Matches" precedes "Cup Bracket" and no "League Standings" heading exists.
- **Task 3 — Frontend gate:** `npm run lint` (exit 0), `npm run test` (146 tests passed, incl. the 2 new), `npm run build` (type-check clean, exit 0).

Resulting render order — LEAGUE: tournament info → League Standings → Matches; CUP: tournament info → Matches → Cup Bracket (unchanged).

## Verification

- LEAGUE detail page: League Standings heading renders above Matches heading — asserted by RTL Test 1.
- CUP detail page: Matches heading renders above Cup Bracket heading, no League Standings heading — asserted by RTL Test 2.
- Matches empty-state copy is exactly `No matches in this tournament yet.` (no "Matches tab").
- Frontend gate green: lint + test (146 passed) + build all exit 0.

## Deviations from Plan

None — plan executed exactly as written. Task 3 introduced no code changes (verification-only pass), so no separate commit was created for it.

## Deferred Issues

None.

## Known Stubs

None. (The test file stubs `LeagueStandingsTable`/`CupBracketSection` — these are intentional test doubles, not production stubs.)

## Self-Check: PASSED

- FOUND: frontend/src/features/tournament/TournamentDetailPage.tsx
- FOUND: frontend/src/features/tournament/TournamentDetailPage.test.tsx
- FOUND commit: c00578c (feat — reorder + copy)
- FOUND commit: 6a31a10 (test — section-order lock)
