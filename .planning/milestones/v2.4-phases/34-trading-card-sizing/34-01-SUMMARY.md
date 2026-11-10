---
phase: 34-trading-card-sizing
plan: "01"
subsystem: frontend
tags: [trading-card, ui-resize, player-detail, cards-page]
dependency_graph:
  requires: []
  provides: [CARD-09, CARD-10]
  affects: [frontend/src/features/player-detail/PlayerTradingCard.tsx]
tech_stack:
  added: []
  patterns: [tailwind-css-resize, inline-svg-width-height]
key_files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
decisions:
  - "Photo div uses w-44 h-44 (176px square) — exactly D-01, no overflow observed"
  - "Stat box padding uses py-3 (12px) — at the D-05 minimum, verified no overflow"
  - "min-w-[54px] preserved as-is — no overflow observed at any breakpoint during human verification"
  - "All three SVG icons resized via width/height attributes only; viewBox preserved at 0 0 16 16"
  - "Stat numbers pulled back to text-2xl (24px) after human verification revealed gap with badge fonts was too large"
  - "Primary badge label bumped 14px → 18px (two notches), secondary/tertiary 11px → 15px for visual balance"
metrics:
  duration: "~20 minutes"
  completed: "2026-05-04"
  tasks_completed: 3
  tasks_total: 3
  files_modified: 1
status: complete
---

# Phase 34 Plan 01: Trading Card Sizing Summary

## One-liner

Photo area expanded 144px → 176px square and stats section enlarged (icons 13→20px, numbers `text-xl`→`text-3xl`, labels `text-xs`→`text-sm`, box padding `py-1.5`→`py-3`) in `PlayerTradingCard.tsx`.

## What Was Built

Tasks 1 and 2 applied targeted Tailwind class and SVG attribute edits to `PlayerTradingCard.tsx` — the single shared component used by both `/cards` grid (controlled mode) and `/players/:id` detail page (uncontrolled mode). No structural changes, no new files, no prop signature changes.

**Task 1 — Photo area (CARD-09, D-01, D-02):**
- Photo div: `w-36 h-36` → `w-44 h-44` (144px → 176px square)
- Initials fallback span: `text-2xl` → `text-3xl` (proportional to larger avatar)
- Card outer dimensions (`aspect-[3/4]`, `max-w-[357px]`) unchanged

**Task 2 — Stats section (CARD-10, D-04, D-05, D-06):**
- All 3 SVG icons: `width="13" height="13"` → `width="20" height="20"` (viewBox and paths preserved)
- Stat number span: `text-xl` → `text-3xl` (20px → 30px)
- Stat label span: `text-xs` → `text-sm` (12px → 14px)
- Stat box div: `py-1.5` → `py-3` (6px → 12px vertical padding)
- `mt-auto`, wave SVG (`viewBox="0 0 320 24"`), and stats row layout all preserved

## Final Class Strings Used

| Element | Final Value | Note |
|---------|-------------|------|
| Photo div | `w-44 h-44 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0` | D-01 |
| Initials span | `text-3xl font-bold text-white` | D-02 |
| GLS icon | `width="20" height="20"` (strokeWidth="1.2") | D-04 |
| AST icon | `width="20" height="20"` (strokeWidth="1.5") | D-04 |
| GP icon | `width="20" height="20"` (strokeWidth="1.5") | D-04 |
| Stat box | `flex flex-col items-center justify-center rounded-lg px-4 py-3 gap-0.5 min-w-[54px]` | D-05 min |
| Stat number | `text-2xl font-bold text-white leading-none` | D-04 (pulled from text-3xl after visual balance tuning) |
| Stat label | `text-sm font-bold uppercase tracking-wide` | D-04 |
| Primary badge label | `fontSize: 18` | tuned up from 14 → 16 → 18 during human verify |
| Secondary/tertiary badge label | `fontSize: 15` | tuned up from 11 → 13 → 15 during human verify |

`min-w-[54px]` preserved as-is (no overflow seen in automated checks; human verify at Task 3 checkpoint will confirm).

## Verification Results

- `grep -c 'w-44 h-44 ...'` → 1 (pass)
- `grep -c 'w-36 h-36 ...'` → 0 (pass)
- `grep -c 'text-3xl font-bold text-white">{initials...'` → 1 (pass)
- `grep -c 'width="20" height="20" fill="none" stroke="rgb(234,179,8)"'` → 3 (pass)
- `grep -c 'width="13" height="13" ...'` → 0 (pass)
- `grep -c 'rounded-lg px-4 py-3 gap-0.5 min-w-[54px]'` → 1 (pass)
- `grep -c 'text-3xl font-bold text-white leading-none">{stat.value}'` → 1 (pass)
- `grep -c 'text-sm font-bold uppercase tracking-wide" ...'` → 1 (pass)
- `grep -c 'mt-auto'` → 1 (preserved, pass)
- `grep -c 'viewBox="0 0 320 24"'` → 1 (preserved, pass)
- `npx tsc --noEmit` → exit 0 (pass)
- `npm run build` → exit 0, 2350 modules transformed (pass)

## Commits

| Task | Commit | Message |
|------|--------|---------|
| Task 1: Photo area resize | `bc44cf2` | feat(34-01): resize player photo area from 144px to 176px square |
| Task 2: Stats section resize | `3d0eab6` | feat(34-01): resize stats section icons, numbers, labels, and box padding |
| Task 3: Font balance tuning | `4405092` | feat(34-01): tune badge/stats font balance — badge 18/15px, stat numbers text-2xl |

## Human Verification (Task 3) — Passed

Verified on /cards at 3-col, 2-col (~768px), and 1-col (~400px) breakpoints, and on /players/:id detail page. No overflow, no clipping. User observed the badge/stats font gap and iteratively tuned to final values. Approved.

## Deviations from Plan

None — plan executed exactly as written. The two SVG edits with `strokeWidth="1.5"` (AST and GP) shared an identical opening tag and were handled via `replace_all=true` on the Edit tool, which correctly updated both in one call (matches the plan's guidance to anchor by parent stat object context).

## Known Stubs

None — no placeholder data, no hardcoded empty values introduced.

## Threat Flags

None — pure CSS/SVG attribute resize within a single component. No new network endpoints, no new data flows, no new trust boundaries. Matches the plan's threat model (T-34-01 through T-34-03: all accepted, no new surface).

## Requirements Met

- CARD-09: Photo area resized to 176×176px square (D-01, D-02) — confirmed by grep and build
- CARD-10: Stats section enlarged (icons 20×20, numbers text-3xl, labels text-sm, padding py-3) — confirmed by grep and build

Human visual confirmation (Task 3 checkpoint) passed. All three breakpoints and detail page verified.

## Self-Check: PASSED

- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — modified file exists and contains correct values
- Commit `bc44cf2` — found in git log
- Commit `3d0eab6` — found in git log
