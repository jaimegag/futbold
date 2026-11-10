---
phase: 61-card-image-export
plan: 03
subsystem: ui
tags: [html-to-image, web-share, canvas-export, react, vitest]

# Dependency graph
requires:
  - phase: 61-01
    provides: "Locked pixelRatio=3, warm-up-not-needed, and the cacheBust:true CORS-taint fix consumed directly by handleExport"
  - phase: 61-02
    provides: "R2 CORS policy allowing the player photo (only cross-origin asset actually on R2) to be captured without tainting the canvas"
provides:
  - "frontend/src/lib/slugify.ts — pure filename slug helper (D-04)"
  - "PlayerTradingCard export control: cardRef scoped to the 357x476 shell, adaptive Share/Save button, handleExport"
  - "SHARE-01 fully implemented and unit-tested at the code level"
affects: ["61-04 (end-to-end real-device verification of the shipped export control against real prod R2/Cloudinary assets)"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "DOM-sibling capture scoping: ref on the captured node only, export/action controls placed as siblings AFTER its closing tag — no html-to-image `filter` predicate needed"
    - "Inline (non-toast) async feedback: local useState(exporting/error) + GetLinkDialog's label-swap + text-destructive <p> shape, reused for a non-mutation async action"
    - "vi.stubGlobal('navigator', {...navigator, canShare, share}) + afterEach(vi.unstubAllGlobals()) as the project's first Web Share test-stubbing pattern"

key-files:
  created:
    - frontend/src/lib/slugify.ts
    - frontend/src/lib/slugify.test.ts
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "Implemented handleExport inline in PlayerTradingCard (no separate hook/component) — well under the ~40-line threshold RESEARCH.md flagged for extracting a useCardExport.ts hook"
  - "jest-dom is NOT installed in this repo (confirmed: no setupFiles, no jest-dom import anywhere) — disabled/class assertions in the new tests use plain DOM properties (`button.disabled`, `el.className.toContain(...)`) instead of toBeDisabled()/toHaveClass(), avoiding a new test dependency"
  - "Anchor-click assertions use `vi.spyOn(HTMLAnchorElement.prototype, 'click')` and read `mock.instances[0]` to recover the exact anchor instance, rather than spying on document.createElement — simpler and avoids interfering with React's own DOM calls"

patterns-established:
  - "Card image export: single toBlob() call feeding both the Web Share File and the desktop anchor-download path (Pattern 1 from RESEARCH.md), now a concrete, tested implementation any future export feature in this codebase can copy"

requirements-completed: [SHARE-01]

# Metrics
duration: 12min
completed: 2026-07-04
---

# Phase 61 Plan 03: Card Image Export Implementation Summary

**Shipped the SHARE-01 export control: a `slugify` helper, a `cardRef`-scoped `html-to-image` capture at the 61-01-locked `pixelRatio: 3` + `cacheBust: true`, and an adaptive Share/Save button in `PlayerTradingCard` covered by 15 passing unit tests (7 new) — full `lint && test && build` gate green.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-07-04T21:03:00Z
- **Completed:** 2026-07-04T21:15:00Z
- **Tasks:** 3 (all `type="auto"`, no checkpoints)
- **Files modified:** 4 (2 new, 2 modified)

## Accomplishments
- `slugify(name)` pure helper: lowercase, NFD diacritic-strip, non-alphanumeric-run collapse, non-empty `'player'` fallback — 6 unit tests covering spaces, diacritics, punctuation+digits, and empty/all-symbol input
- `PlayerTradingCard` now renders a single adaptive export control (D-01) that captures the 357×476 card shell — and only the shell — via a `ref` placed structurally inside it, with the button as a DOM sibling after its closing tag
- `handleExport` implements the full D-02/D-03/D-04/D-06/D-07 flow: one `toBlob(cardRef.current, { pixelRatio: 3, cacheBust: true, backgroundColor: '#000000' })` call, `navigator.canShare`-gated Web Share (files-only payload) vs. anchor-download fallback, AbortError swallow, inline `text-destructive` error on any other failure, spinner-and-disable via local `exporting` state
- Extended `PlayerTradingCard.test.tsx` with the project's first `navigator.share`/`canShare` test stubs and an `html-to-image` module mock; added 9 new export-behavior tests (2 happy-path + 3 D-05 disabled/enabled states + 2 D-07 error-handling cases), bringing the file to 15 passing tests
- Full mandatory CLAUDE.md frontend gate (`npm run lint && npm run test && npm run build`) run and confirmed green (134/134 unit tests, 0 lint errors, clean production build)

## Task Commits

Each task was committed atomically:

1. **Task 1: slugify helper (D-04) with tests** - `5b9e6a8` (feat)
2. **Task 2: Export control + handleExport in PlayerTradingCard** - `dd5dbe5` (feat)
3. **Task 3: Edge-state tests (D-05, D-07) + mandatory frontend gate** - `c630a53` (test)

**Plan metadata:** (this commit) `docs: complete plan`

## Files Created/Modified
- `frontend/src/lib/slugify.ts` - Pure filename-slug helper backing D-04's `{slug}-card.png` filename
- `frontend/src/lib/slugify.test.ts` - 6 unit tests for slugify (Jane Doe, José Ñoño, whitespace, punctuation+digits, empty, all-symbol)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - Added `cardRef`, `exporting`/`exportError` state, `canShareFiles` feature-detect, `handleExport`, and the adaptive Share/Save `Button` + inline error `<p>`
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` - Added `html-to-image` module mock, `afterEach(vi.unstubAllGlobals())`, and a new `describe('SHARE-01: card image export', ...)` block (9 tests)

## Decisions Made

1. **Inline implementation, no extracted hook/component.** RESEARCH.md's "Recommended Project Structure" only called for extracting a `useCardExport.ts` hook if `handleExport` grows past ~40 lines. The final implementation stayed comfortably under that, so it's inline in `PlayerTradingCard.tsx` per the plan's own guidance — no scope creep.
2. **No jest-dom dependency added.** Confirmed via `vitest.config.ts` (`setupFiles: []`) and a repo-wide grep that no test currently imports `@testing-library/jest-dom`. Rather than adding a new dependency mid-plan (out of scope for SHARE-01 and against the project's "resist unnecessary abstraction/dependencies" research guidance), the D-05/D-07 assertions use plain DOM property checks (`(button as HTMLButtonElement).disabled`, `el.className.toContain('text-destructive')`), which are functionally equivalent to the jest-dom matchers.
3. **Anchor-click test pattern:** used `vi.spyOn(HTMLAnchorElement.prototype, 'click')` and read `mock.instances[0]` to recover the exact clicked anchor (and its `.download` attribute) rather than spying on `document.createElement('a')` — simpler, and avoids intercepting React's own internal DOM node creation.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Used plain DOM assertions instead of jest-dom matchers**
- **Found during:** Task 3 (writing D-05/D-07 edge-state tests)
- **Issue:** Initial test drafts used `expect(button).toBeDisabled()` and `expect(errorMsg).toHaveClass(...)`, both jest-dom matchers. Running the suite failed with `Invalid Chai property: toBeDisabled` / `toHaveClass` — this repo has never registered `@testing-library/jest-dom` (`vitest.config.ts` has `setupFiles: []`, and no other test file imports it).
- **Fix:** Rewrote the four affected assertions to use native DOM properties: `(button as HTMLButtonElement).disabled` for boolean checks, and `errorMsg.className.toContain('text-destructive')` for the class check. No new dependency installed.
- **Files modified:** frontend/src/features/player-detail/PlayerTradingCard.test.tsx
- **Verification:** `npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx` — all 15 tests green after the fix
- **Committed in:** `c630a53` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Purely a test-authoring correction; no behavior, dependency, or scope change. All plan-mandated behaviors (D-01 through D-07) are implemented and tested exactly as specified.

## Issues Encountered

None beyond the jest-dom deviation documented above.

## User Setup Required

None - no external service configuration required by this plan. The R2 CORS policy (61-02) and the pixelRatio/cacheBust decisions (61-01) were already locked by prior plans in this phase; this plan only consumes them in application code.

## Next Phase Readiness

SHARE-01 is fully implemented and unit-tested at the code level:
- Card-only capture (ref scoping verified via `grep -c 'ref={cardRef}'` = 1, on the shell div, not the outer wrapper or filter row)
- Adaptive Share/Save control with files-only Web Share payload (D-06, tested)
- Slugified download filename (D-04, tested)
- D-05 disabled/enabled edge states and D-07 error/abort handling (tested)
- Full mandatory frontend gate green (lint, 134 unit tests, build)

**Remaining for 61-04:** real-device end-to-end verification — this plan's success criterion #3 (a real prod R2/Cloudinary asset export with zero taint, on an actual mobile device to confirm the Web Share sheet appears and produces a usable PNG) is explicitly out of scope here and deferred to 61-04 per the plan's own `<success_criteria>` section. No blockers.

---
*Phase: 61-card-image-export*
*Completed: 2026-07-04*

## Self-Check: PASSED

All created/modified files verified present on disk; all 3 task commit hashes (`5b9e6a8`, `dd5dbe5`, `c630a53`) verified present in `git log`.
