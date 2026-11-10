---
phase: 57-player-view-ux-penalty-notation
plan: 01
status: complete
requirements: [UX-07, CUP-07]
completed: 2026-06-29
---

# Plan 57-01 Summary

## What was built

Reworked the player detail page navigation to be **Card-first** with an explicit
labeled **Stats/Card** toggle and a **separate inline-collapsible Match History**
control (UX-07), and replaced the hand-rolled penalty score formatting in
`MatchHistoryTab` with the shared `formatMatchScore` helper (CUP-07).

### Task 1 — Penalty notation (CUP-07)
- `MatchHistoryTab.tsx` now imports `formatMatchScore` from `@/types/match` and
  uses it for **all** matches. Penalty matches render `2 (4) : 2 (3)`, non-penalty
  `2 : 3` (colon-with-spaces), consistent with `MatchTable` and tournament detail.
  Per D-08/D-09 the non-penalty separator intentionally changed from en-dash to
  colon-space — accepted, not a regression. The `W`/`L`/`—` result prefix and
  `resultClass` coloring are preserved.
- New `MatchHistoryTab.test.tsx` (6 tests): penalty + non-penalty notation,
  null-score em-dash/en-dash, W/L result coloring, empty-state copy.

### Task 2 — Card-first labeled toggle + separate Match History (UX-07)
- `PlayerDetailPage.tsx`: replaced `const [cardView, setCardView]` with
  `activeView: 'stats' | 'card'` (default `'card'`) + `isHistoryOpen: boolean`
  (default `false`). Removed the `CreditCard` icon button and the old
  `Stats | Match History` `tabContent` strip.
- Built one shared **view-controls cluster** (`flex items-center justify-between
  mb-4`): controlled shadcn `Tabs` `Stats | Card` segmented toggle on the left, a
  separate outline `Match History` button (ChevronDown/ChevronUp) on the right.
  Rendered identically in both the manager and token layout branches (D-06).
- Main content switches on `activeView` (`PlayerTradingCard` vs `StatsTab`); the
  Match History collapsible (`{isHistoryOpen && ...}`, `mt-4 border-t pt-4`)
  renders below without hiding the Card/Stats view (D-03). Manager Edit/Get Link
  header buttons unchanged (D-07).
- New `PlayerDetailPage.test.tsx` (4 tests): default-Card render (token + manager),
  Stats toggle, Match History expand/collapse-without-hiding.

### Task 3 — Mandatory frontend gate
- `cd frontend && npm run lint && npm run test && npm run build` — all green.

## Verification

| Check | Result |
|-------|--------|
| `npm run lint` | exit 0 |
| `npm run test` (vitest run) | 76/76 passed across 12 files |
| `npm run build` (tsc -b + vite build) | success |
| UX-07 (labeled Card-first toggle, separate Match History, both layouts) | ✅ |
| CUP-07 (`formatMatchScore` for all matches) | ✅ |

No pre-existing tests regressed (PlayerTradingCard 8/8, MatchTable 10/10, etc.).

## Key files

- Modified: `frontend/src/features/player-view/MatchHistoryTab.tsx`
- Created: `frontend/src/features/player-view/MatchHistoryTab.test.tsx`
- Modified: `frontend/src/features/player-detail/PlayerDetailPage.tsx`
- Created: `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`

## Deviations

None. All 9 CONTEXT decisions (D-01…D-09) implemented as specified.

## Notes for verification (UAT)

- This was executed **inline by the orchestrator** after the spawned `gsd-executor`
  hit a session limit mid-Task-1 (Task 1 source edits were uncommitted, no SUMMARY).
  Task 1 work was verified green and committed, then Tasks 2–3 completed inline.
- Commits: `b53a8d9` (Task 1), Task 2 commit, this tracking commit.

## Self-Check: PASSED
