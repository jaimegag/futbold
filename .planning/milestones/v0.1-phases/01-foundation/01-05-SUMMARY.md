---
phase: 01-foundation
plan: 05
subsystem: ui
tags: [react, typescript, form-reset, avatar, djb2-hash]

# Dependency graph
requires:
  - phase: 01-foundation/01-03
    provides: PlayerForm and PlayerAvatar components built in roster UI plan
provides:
  - PlayerForm dialog resets all fields (including file input) on every open via open-in-deps useEffect
  - PlayerAvatar produces well-distributed colors for typical player names via djb2-XOR hash
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Dialog open-state in useEffect deps: include `open` in dependency array to re-fire effect on every dialog open, not just when controlled value changes"
    - "djb2-XOR hash for short string color bucketing: seed=5381, ((hash << 5) + hash) ^ charCode, (hash >>> 0) % N for unsigned modulo"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/PlayerForm.tsx
    - frontend/src/features/roster/PlayerAvatar.tsx

key-decisions:
  - "Add 'open' to useEffect deps instead of resetting in onClose callback — keeps reset logic colocated with populate logic in one effect"
  - "Use (hash >>> 0) % PALETTE.length instead of Math.abs(hash) % PALETTE.length — Math.abs(INT_MIN) returns INT_MIN (still negative), unsigned right shift is always correct"
  - "djb2-XOR over djb2-multiply: XOR variant produces 6 distinct colors for the 6 UAT test names vs 3-4 with original hash * 31"

patterns-established:
  - "File input clearing: assign fileInputRef.current.value = '' in the else branch of the form-populate effect (not in onClose) so it fires on open transition"

requirements-completed: [ROST-01, ROST-02]

# Metrics
duration: 3min
completed: 2026-03-01
---

# Phase 1 Plan 5: Form Reset + Avatar Color Polish Summary

**Stale-form-on-reopen fixed via open-in-deps useEffect, and avatar color clustering fixed via djb2-XOR hash replacing hash * 31 multiplier**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-03-01T17:25:30Z
- **Completed:** 2026-03-01T17:26:40Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Add Player dialog now opens with completely blank fields every time — name, jersey number, positions, and photo file input all cleared on each open
- Avatar color distribution across 12 palette entries improved: 6 typical player names ("John Smith", "Carlos Lopez", "Erik Larsson", "Ahmed Hassan", "Luca Ferrari", "Tom Brown") now map to 6 distinct colors (previously clustered to 3-4)
- Both changes are surgical single-file fixes with no API surface changes

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix Add Player form not resetting on re-open** - `19398e1` (fix)
2. **Task 2: Fix avatar color distribution with djb2-XOR hash** - `1a0e375` (fix)

## Files Created/Modified

- `frontend/src/features/roster/PlayerForm.tsx` - Added `open` to useEffect dependency array; added `fileInputRef.current.value = ''` in else branch to clear file input on add-mode open
- `frontend/src/features/roster/PlayerAvatar.tsx` - Replaced hash * 31 with djb2-XOR: seed 5381, `((hash << 5) + hash) ^ charCode`, `(hash >>> 0) % PALETTE.length`

## Decisions Made

- Added `open` to useEffect deps rather than a separate effect or resetting in `onClose` — keeps populate and reset logic colocated in one effect, React re-fires when `open` flips true
- Used `(hash >>> 0)` (unsigned right shift) for unsigned 32-bit conversion instead of `Math.abs()` — `Math.abs(INT_MIN)` returns `INT_MIN` (still negative due to two's complement overflow), making `Math.abs` incorrect at boundary values
- Chose djb2-XOR over the standard djb2-multiply variant because XOR provides better bit avalanche for 3-15 character names, confirmed by testing all 6 UAT names map to 6 distinct palette slots

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- UAT gaps #12 (stale form) and #5 (avatar color clustering) are closed
- Roster UI feature set is complete and polished for phase 1
- Phase 2 (Tournament & Match Structure) can begin

---
*Phase: 01-foundation*
*Completed: 2026-03-01*
