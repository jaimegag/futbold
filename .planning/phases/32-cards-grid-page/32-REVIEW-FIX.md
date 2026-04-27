---
phase: 32-cards-grid-page
fixed_at: 2026-04-26T22:10:00Z
review_path: .planning/phases/32-cards-grid-page/32-REVIEW.md
iteration: 1
fix_scope: all
findings_in_scope: 5
fixed: 5
skipped: 0
status: all_fixed
---

# Phase 32: Code Review Fix Report

**Fixed at:** 2026-04-26T22:10:00Z
**Source review:** .planning/phases/32-cards-grid-page/32-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5
- Fixed: 5
- Skipped: 0

## Fixed Issues

### WR-01: Tournament select `onValueChange` produces `NaN` in uncontrolled mode

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** f711cbe — fix(32): WR-01 WR-02 fix tournament NaN and controlled-null fallback in PlayerTradingCard
**Fix applied:** Already applied in prior pass. Changed `onValueChange={(v) => setSelectedTournamentId(Number(v))}` to `onValueChange={(v) => setSelectedTournamentId(v ? Number(v) : null)}`, matching the defensive pattern already used in CardsPage.tsx.

---

### WR-02: Controlled `null` prop falls back to first item instead of "no filter"

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** f711cbe — fix(32): WR-01 WR-02 fix tournament NaN and controlled-null fallback in PlayerTradingCard
**Fix applied:** Already applied in prior pass. `effectiveSeason` and `effectiveTournamentId` in the controlled branch now use `controlledSeason ?? null` and `controlledTournamentId ?? null` directly, rather than falling back to `sortedSeasons[0]` / `tournaments[0]?.id`. The uncontrolled branch retains its local-default behaviour.

---

### WR-03: `isLoading` guard hides the filter bar while seasons/tournaments are still fetching

**Files modified:** `frontend/src/features/cards/CardsPage.tsx`
**Commit:** 82eb3a7 — fix(32): WR-03 combine loading states so filter bar waits for all three queries
**Fix applied:** Already applied in prior pass. Destructured `isLoading: playersLoading`, `isLoading: seasonsLoading`, and `isLoading: tournamentsLoading` from each query, then derived `const isLoading = playersLoading || seasonsLoading || tournamentsLoading`. The existing `if (isLoading)` skeleton block now covers all three queries.

---

### IN-01: `PlayerTradingCard` re-fetches seasons and tournaments on every card instance

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Fix applied:** No code change required — resolved by WR-02 fix. TanStack Query deduplicates the network requests via shared cache; with WR-02 fixed, each card's local fallback computation is no longer consulted in controlled mode, making this purely informational.

---

### IN-02: `POSITION_ORDER` list in `PlayerTradingCard` duplicates the canonical `POSITIONS` constant

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** 4ab4f35 — fix(32): IN-02 reuse shared POSITIONS constant in PlayerTradingCard
**Fix applied:** Removed the inline `const POSITION_ORDER = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'];` declaration. Added `import { POSITIONS } from '@/types/player';`. Replaced both `.indexOf(a.position)` / `.indexOf(b.position)` calls in the sort comparator with `POSITIONS.indexOf(a.position as typeof POSITIONS[number])` and `POSITIONS.indexOf(b.position as typeof POSITIONS[number])`. TypeScript type-check (`npx tsc --noEmit`) passed cleanly with zero errors.

---

## Skipped Issues

(none)

---

_Fixed: 2026-04-26T22:10:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
