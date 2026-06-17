---
phase: 44-multi-select-filters
plan: "02"
subsystem: ui
tags: [react, shadcn, radix-ui, tanstack-query, typescript, multi-select, popover, checkbox]

# Dependency graph
requires:
  - phase: 44-multi-select-filters plan 01
    provides: Backend list-param endpoints (/api/stats, /api/stats/position-breakdown) accepting repeated tournamentIds/seasons
provides:
  - Reusable MultiSelectDropdown component (Radix Popover + Checkbox, count-indicator trigger, Select all/Clear, scrollable list)
  - shadcn popover.tsx and checkbox.tsx primitives
  - Array-param API client (getAggregateStats/getPositionBreakdown) with AggregateStatsParams/PositionBreakdownParams types
affects:
  - 44-multi-select-filters plan 03 (StatsPage wiring — consumes MultiSelectDropdown + updated api/stats.ts)
  - 44-multi-select-filters plan 04 (any additional surface wiring)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "MultiSelectDropdown: single reusable controlled component using Radix Popover + Checkbox with count-indicator trigger (0 → placeholder, 1 → label, 2+ → N selected)"
    - "Array params: URLSearchParams.append repeated per element — no join, no comma-separated strings"
    - "PopoverContent width-match via style={{ width: 'var(--radix-popover-trigger-width)' }}"
    - "Trigger classes mirror shadcn SelectTrigger (h-9, border-input, rounded-md, px-3 py-2, text-sm)"

key-files:
  created:
    - frontend/src/components/ui/popover.tsx
    - frontend/src/components/ui/checkbox.tsx
    - frontend/src/components/ui/multi-select-dropdown.tsx
  modified:
    - frontend/src/api/stats.ts
    - frontend/src/types/stats.ts

key-decisions:
  - "MultiSelectDropdown defers visual verification to Wave 2 (approved by user at checkpoint — wiring plans will confirm rendering)"
  - "Array params use URLSearchParams.append (not join) to produce ?tournamentIds=A&tournamentIds=B matching Plan 01 backend @RequestParam List<String>"
  - "Empty selection does not send params at all — callers gate with enabled (not an empty-list short-circuit in the API layer)"

patterns-established:
  - "MultiSelectDropdown props: options: {value:string;label:string}[], selected: string[], onChange: (selected:string[])=>void, placeholder?, triggerClassName?, maxHeight? (default 240)"
  - "getAggregateStats(params?: AggregateStatsParams) / getPositionBreakdown(params?: PositionBreakdownParams) — both accept optional array-field param bags"

requirements-completed: [FILT-05]

# Metrics
duration: continuation (Tasks 1-3 by prior executor; Task 4 checkpoint resolved)
completed: 2026-06-14
---

# Phase 44 Plan 02: MultiSelectDropdown Component + API Array Params Summary

**Reusable MultiSelectDropdown (Radix Popover + shadcn Checkbox) with count-indicator trigger and array-param API client for stats endpoints**

## Performance

- **Duration:** Multi-session (Tasks 1-3 by prior executor; continuation resolved checkpoint)
- **Started:** 2026-06-14
- **Completed:** 2026-06-14
- **Tasks:** 4 (3 auto + 1 checkpoint resolved as approved)
- **Files modified:** 5

## Accomplishments

- Installed shadcn popover and checkbox primitives (Radix-backed, new-york/slate preset)
- Built 142-line MultiSelectDropdown component: count-indicator trigger, Select all/Clear action bar, scrollable checkbox list, footer count, width-matched PopoverContent
- Updated api/stats.ts + types/stats.ts to accept AggregateStatsParams/PositionBreakdownParams with `tournamentIds?: string[]` / `seasons?: string[]` and encode as repeated URLSearchParams entries

## Task Commits

Each task was committed atomically:

1. **Task 1: Install shadcn popover + checkbox primitives** - `588f400` (feat)
2. **Task 2: Build MultiSelectDropdown component** - `7f47ff0` (feat)
3. **Task 3: Array-param API client + types** - `6d18e96` (feat)
4. **Task 4: checkpoint:human-verify** — Resolved as APPROVED (user deferred visual verification to Wave 2)

**Plan metadata:** (this commit)

## Files Created/Modified

- `frontend/src/components/ui/popover.tsx` — Radix Popover primitive via shadcn registry
- `frontend/src/components/ui/checkbox.tsx` — Radix Checkbox primitive via shadcn registry
- `frontend/src/components/ui/multi-select-dropdown.tsx` — Reusable controlled MultiSelectDropdown (142 lines); exports `MultiSelectDropdown` and `MultiSelectDropdownProps`
- `frontend/src/api/stats.ts` — `getAggregateStats(params?: AggregateStatsParams)` and `getPositionBreakdown(params?: PositionBreakdownParams)` with repeated-append URLSearchParams building
- `frontend/src/types/stats.ts` — `AggregateStatsParams { tournamentIds?: string[]; seasons?: string[] }` and `PositionBreakdownParams { tournamentIds?: string[]; seasons?: string[] }` exported alongside existing `AggregateStat` response interface

## Decisions Made

- **Visual verification deferred to Wave 2:** User approved the checkpoint — MultiSelectDropdown will be confirmed visually once wired into StatsPage in plan 03
- **No empty-list short-circuit in API layer:** Callers use TanStack Query `enabled` guard; the API function does not skip or omit params when array is empty — callers control whether to invoke at all
- **`URLSearchParams.append` repeated calls:** Matches the Spring `@RequestParam List<String>` binding on the backend (Plan 01 contract); produces `?tournamentIds=A&tournamentIds=B` correctly

## Deviations from Plan

None — plan executed exactly as written. Checkpoint resolved as approved per user instruction.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- MultiSelectDropdown ready to consume in Wave 2 (plan 03 StatsPage wiring, plan 04 if applicable)
- API client functions exported with correct signatures for hook wiring:
  - `getAggregateStats(params?: AggregateStatsParams): Promise<AggregateStat[]>`
  - `getPositionBreakdown(params?: PositionBreakdownParams): Promise<PositionBreakdownRow[]>`
- Both param types exported from `frontend/src/types/stats.ts`
- No blockers

---
*Phase: 44-multi-select-filters*
*Completed: 2026-06-14*
