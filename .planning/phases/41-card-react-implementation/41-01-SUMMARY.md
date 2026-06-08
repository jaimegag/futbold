---
phase: 41-card-react-implementation
plan: "01"
subsystem: frontend/player-trading-card
status: checkpoint-pending-human-verify
tags: [react, trading-card, ui, css, vite-env, tailwind]
dependency_graph:
  requires: []
  provides: [PlayerTradingCard-rewrite, VITE_CARD_TEMPLATE_URL-wiring]
  affects: [PlayerDetailPage, CardsPage, PlayerViewPage]
tech_stack:
  added: []
  patterns: [3-layer-absolute-stack, frosted-glass-panel, module-level-env-const, inline-style-design-tokens]
key_files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/.env.example
decisions:
  - "Removed PALETTE import from PlayerAvatar since bgClass line was eliminated — initials fallback now uses fixed CSS gradient (linear-gradient(140deg, #7f1d1d 0%, #3a0808 100%)) on the photo zone div, which supersedes the Tailwind palette approach for this component"
  - "Tasks 1 and 2 implemented as a single atomic file write — the 3-layer shell scaffolding and content stack restyle were too intertwined to produce a meaningful intermediate state; both committed in c192bc4"
metrics:
  duration: "~25 minutes"
  completed: "2026-06-08"
  tasks_completed: 3
  tasks_total: 4
  files_changed: 3
---

# Phase 41 Plan 01: PlayerTradingCard Rewrite Summary

**One-liner:** Full rewrite of PlayerTradingCard to Phase 40 approved design: 3-layer absolute stack with VITE_CARD_TEMPLATE_URL image/fallback background, platinum #b8b8c8 accent replacing yellow-gold, frosted-glass stats panel replacing SVG wave, and text-shadow legibility on name and jersey number.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Wire VITE_CARD_TEMPLATE_URL and build 3-layer card shell | c192bc4 | PlayerTradingCard.tsx, .env.example |
| 2 | Restyle content stack (included in Task 1 commit) | c192bc4 | PlayerTradingCard.tsx |
| 3 | Reconcile test suite and verify production build | 16cf38e | PlayerTradingCard.test.tsx |
| 4 | Human design verification | PENDING-HUMAN-VERIFY | — |

## What Was Built

### PlayerTradingCard.tsx — Full Rewrite

The component was rewritten from a single flat-red-gradient div to a 3-layer absolute-position stack:

- **Layer 0 (z:0):** Background image (`url(${cardBgUrl})`) when `VITE_CARD_TEMPLATE_URL` is set; maroon radial gradient + crosshatch texture as fallback.
- **Layer 1 (z:1):** Bottom-to-top legibility gradient (`linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)`). Conditionally rendered **only** when `cardBgUrl` is truthy (no overlay in fallback state per D-02).
- **Layer 2 (z:2):** Full-height flex column with 12px padding containing:
  - Header row: team logo circle (46x46px) top-left, platinum jersey number top-right with text-shadow
  - Photo zone wrapper (flex:1): 176x176px zone with platinum border, gradient fallback background, initials via `initials()` function
  - Name/positions block: semi-transparent maroon bg (`rgba(69,10,10,0.65)`), length-adaptive name styling (15px wrap for >24 chars, 20px ellipsis otherwise), 3-tier position badges hard-capped at 4
  - Frosted stats panel: `rgba(0,0,0,0.25)` + `backdrop-filter: blur(10px)`, platinum-bordered stat boxes with triple-digit font reduction rule

**Card shell:** Fixed 357x476px, `border: 4px solid #b8b8c8`, `borderRadius: 16px`, elevation shadow.

**Palette swap:** All `rgb(234,179,8)` yellow-gold replaced with `#b8b8c8` platinum silver. Flat `linear-gradient(135deg, rgb(220,38,38)...)` background removed. SVG wave divider removed.

**Loading dim:** `opacity-50` moved from `mt-auto` wrapper to the frosted stats panel only (D-06 — photo and name remain fully visible during background refetch).

### .env.example Update

Added documented `VITE_CARD_TEMPLATE_URL=` entry with multi-line comment explaining the fallback behavior.

### PlayerTradingCard.test.tsx — BUG-05 Retargeted

BUG-05 tests updated:
- Replaced `container.querySelector('.mt-auto')` with `screen.getByRole('group', { name: /GLS/i }).closest('.opacity-50')`
- Initial-load test: asserts GLS group ancestor has no `.opacity-50` class
- Background-refetch test: asserts GLS group ancestor has `.opacity-50` class
- BUG-03 and BUG-04 tests left untouched

## Deviations from Plan

### Plan-Aligned Changes (Not Deviations)

**1. PALETTE import removed**
- **Found during:** Task 2 implementation
- **Issue:** After removing `bgClass = PALETTE[player.id % PALETTE.length]`, `PALETTE` is no longer referenced anywhere in the file. Lint would fail with "unused import" error.
- **Fix:** Removed `PALETTE` from the `@/features/roster/PlayerAvatar` import, keeping `initials`. This was explicitly specified in PATTERNS.md: "Remove it from the `@/features/roster/PlayerAvatar` import, keeping `initials`".
- **CLAUDE.md note:** CLAUDE.md says to use `PALETTE[player.id % PALETTE.length]` for non-table avatar contexts. In this rewrite, the photo zone background is now a fixed CSS gradient (per the approved Phase 40 design), so the PALETTE mechanism is superseded. The design spec (trading-card-design.md) is the authoritative source for this component.
- **Commit:** c192bc4

**2. Tasks 1 and 2 committed together**
- **Reason:** The 3-layer shell scaffold (Task 1) and the content stack restyle (Task 2) share the same file. Writing an intermediate state with only the shell (Layer 2 children unstyled) would have introduced a compilation failure mid-task. Both tasks were implemented as a single atomic rewrite.
- **Impact:** No behavioral change — both tasks' acceptance criteria pass. c192bc4 captures both.

## Verification Results

```
✓ const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL — present
✓ VITE_CARD_TEMPLATE_URL= — in .env.example
✓ No border-red-900, aspect-[3/4], max-w-[357px] in component
✓ No rgb(234,179,8) yellow-gold in component
✓ No viewBox="0 0 320 24" SVG wave in component
✓ No mt-auto wrapper in component
✓ backdropFilter: 'blur(10px)' and WebkitBackdropFilter present
✓ background: 'rgba(0,0,0,0.25)' on stats panel
✓ isFetching && !isLoading opacity-50 on stats panel only
✓ .slice(0, 4) badge cap present
✓ photo zone: linear-gradient(140deg, ...) + rgba(184,184,200,0.45) border
✓ textShadow on jersey number and player name
✓ All SVG icons: stroke="#b8b8c8", width="16" height="16"
✓ npx tsc -b exits 0
✓ npm run lint exits 0
✓ npx vitest run PlayerTradingCard.test.tsx — 6/6 tests pass
✓ npm run build exits 0 (tsc + vite production build)
✓ PlayerDetailPage.tsx and CardsPage.tsx — unmodified (diff clean)
✓ No querySelector('.mt-auto') in test file
```

## Checkpoint: Task 4 — PENDING-HUMAN-VERIFY

Task 4 is a `checkpoint:human-verify` gate. The automated portion (Tasks 1-3) is complete and committed. Human visual verification is required before this plan can be marked complete.

**How to verify:**
1. Start the dev server: `cd frontend && npm run dev`
2. **Fallback state** (no image) — ensure `.env.local` does NOT set `VITE_CARD_TEMPLATE_URL` (or it is empty). Visit `http://localhost:5173/players/1`. Confirm: card is 357x476px with 4px platinum border and 16px rounded corners; background is maroon radial gradient; stats section is frosted-glass panel (no SVG wave); name and jersey number have soft text shadow; stat box borders, stat labels, and jersey number are platinum silver.
3. **Image state** — add `VITE_CARD_TEMPLATE_URL=<test image URL>` to `frontend/.env.local`, restart dev server, reload. Confirm: image fills the whole card; bottom-to-top dark overlay keeps lower content legible.
4. **Consumer /cards** — visit `http://localhost:5173/cards`. Confirm cards render at 357px in the grid with new design; tab switching dims only the stats panel.
5. **Consumer token view** — open a public player link. Confirm same card design renders for external users.
6. **Edge cases** — find a player with >24 char name (wraps at 15px); find a player with 5+ positions (at most 4 badges show).

**Resume signal:** Type "approved" if the card matches the approved design, or describe what looks wrong.

## Known Stubs

None. The component fetches real data from the API and all stat/position/player fields are wired.

## Threat Flags

No new network endpoints, auth paths, file access patterns, or schema changes introduced. `VITE_CARD_TEMPLATE_URL` is a build-time operator-controlled public asset URL (T-41-01, T-41-02 — both "accept" disposition per plan threat model). No new threat surface beyond what was analyzed in the plan.

## Self-Check: PASSED

All created/modified files found on disk. All commits verified in git log.
