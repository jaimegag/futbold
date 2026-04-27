---
phase: 32-cards-grid-page
fixed_at: 2026-04-27T03:10:00Z
review_path: .planning/phases/32-cards-grid-page/32-REVIEW.md
iteration: 1
fix_scope: critical_warning
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 32: Code Review Fix Report

**Fixed at:** 2026-04-27T03:10:00Z
**Source review:** .planning/phases/32-cards-grid-page/32-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (WR-01, WR-02, WR-03 — critical_warning scope)
- Fixed: 3
- Skipped: 0

## Fixed Issues

### WR-01: Tournament select `onValueChange` produces `NaN` in uncontrolled mode

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** f711cbe — fix(32): WR-01 WR-02 fix tournament NaN and controlled-null fallback in PlayerTradingCard
**Applied fix:** Changed `onValueChange={(v) => setSelectedTournamentId(Number(v))}` to `onValueChange={(v) => setSelectedTournamentId(v ? Number(v) : null)}` on line 131, matching the defensive pattern already used in CardsPage.tsx.

---

### WR-02: Controlled `null` prop falls back to first item instead of "no filter"

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** f711cbe — fix(32): WR-01 WR-02 fix tournament NaN and controlled-null fallback in PlayerTradingCard
**Applied fix:** `effectiveSeason` and `effectiveTournamentId` in the controlled branch now use `controlledSeason ?? null` and `controlledTournamentId ?? null` directly, rather than falling back to `sortedSeasons[0]` / `tournaments[0]?.id`. The uncontrolled branch retains its local-default behaviour. Added a comment clarifying the distinction.

---

### WR-03: `isLoading` guard hides the filter bar while seasons/tournaments are still fetching

**Files modified:** `frontend/src/features/cards/CardsPage.tsx`
**Commit:** 82eb3a7 — fix(32): WR-03 combine loading states so filter bar waits for all three queries
**Applied fix:** Destructured `isLoading: playersLoading`, `isLoading: seasonsLoading`, and `isLoading: tournamentsLoading` from each query, then derived `const isLoading = playersLoading || seasonsLoading || tournamentsLoading`. The existing `if (isLoading)` skeleton block now covers all three queries, preventing the filter bar from rendering with empty dropdowns during the fetch window.

---

## Skipped Issues

### IN-01: `PlayerTradingCard` re-fetches seasons and tournaments on every card instance

**Reason:** Info finding — not in fix scope (critical_warning only)

### IN-02: `POSITION_ORDER` list in `PlayerTradingCard` duplicates the canonical `POSITIONS` constant

**Reason:** Info finding — not in fix scope (critical_warning only)

---

_Fixed: 2026-04-27T03:10:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
