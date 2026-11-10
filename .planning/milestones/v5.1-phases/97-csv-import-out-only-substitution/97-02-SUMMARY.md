---
phase: 97-csv-import-out-only-substitution
plan: 02
subsystem: match-events
tags: [react, react-hook-form, shadcn-select, vitest, csv-import]

# Dependency graph
requires:
  - phase: 97-01
    provides: "The CsvParser fork and MatchEventTimeline render branch that make an imported OUT-only substitution reachable in the first place — this plan makes the resulting event editable"
provides:
  - "MatchEventTable.validate() aligned to MatchService.java:216-221 — a SUBSTITUTION row requires only a player-off, matching the backend contract exactly"
  - "The On: PlayerSelect renders a 'None' placeholder when no incoming player is selected, reusing the Assist select's established pattern"
affects: []

actuals:
  tokens: 934
  tasks: 2
  commits: 2
  plan_head_before: d52d8e94f1a1216807a307d2874abb5f848d0917

tech-stack:
  added: []
  patterns:
    - "Deletion, not addition: the fix is removing a client-side validation branch that had drifted ahead of the server contract, rather than adding new logic"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchEventTable.tsx
    - frontend/src/features/match/MatchEventTable.test.tsx

key-decisions:
  - "D-97-05 implemented exactly as locked: deleted the hasPlayerOn branch in validate(), leaving the player-off check as the sole SUBSTITUTION rule — accepted consequence is a manager can now also hand-enter an OUT-only substitution"
  - "D-97-06 implemented exactly as locked: placeholder=\"None\" added to the On: field's PlayerSelect call, mirroring the Assist select's existing pattern verbatim, no new convention"

requirements-completed: [IMPT-14]

coverage:
  - id: D1
    description: "A match holding an imported OUT-only substitution event has a saveable event grid — validate() no longer requires an incoming player for a SUBSTITUTION row (ROADMAP success criterion 1, IMPT-14, D-97-05)"
    requirement: "IMPT-14"
    verification:
      - kind: unit
        ref: "MatchEventTable.test.tsx#'saves a substitution row carrying only a player-off, with no incoming player (D-97-05, imported OUT-only event)'"
        status: pass
    human_judgment: false
  - id: D2
    description: "A substitution row with neither player-off nor player-off guest name still blocks the save with the existing message (MATCH-09 no-regression, ROADMAP success criterion 2)"
    verification:
      - kind: unit
        ref: "MatchEventTable.test.tsx#'surfaces the existing \"Player off is required\" message when saving a substitution missing the player-off side' (existing test, unmodified, still passing)"
        status: pass
    human_judgment: false
  - id: D3
    description: "An intentionally empty On: selection renders the 'None' placeholder through the same SelectValue placeholder slot the Assist select already uses (UC-6, ROADMAP success criterion 3, D-97-06)"
    verification:
      - kind: unit
        ref: "MatchEventTable.test.tsx#'a SUBSTITUTION card renders the \"None\" placeholder on the On: control when no incoming player is selected (D-97-06)'"
        status: pass
    human_judgment: false
  - id: D4
    description: "No new component, colour, typographic size, spacing value or per-row affordance was introduced (UC-7, ROADMAP success criterion 4) — the change is one deleted validation branch and one existing placeholder prop reused verbatim"
    verification:
      - kind: other
        ref: "git diff of both commits (2fd14d1c, 91ff042e) — confirmed select.tsx has zero diff, PlayerSelect's prop-type declaration is unchanged, and no hint text/badge/new markup was added anywhere in MatchEventTable.tsx (code-verified)"
        status: pass
    human_judgment: false

duration: ~12min
completed: 2026-09-17
status: complete
---

# Phase 97 Plan 02: Match Event Grid — Substitution Validation Alignment Summary

**Deleted the client-side "player on required" rule from the substitution validator so it matches the backend's player-off-only contract, and gave the On: select a "None" placeholder so an empty incoming-player choice reads as deliberate.**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-09-17T14:09:00Z (approximate)
- **Completed:** 2026-09-17T14:20:53Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `MatchEventTable.validate()`'s SUBSTITUTION branch now enforces exactly one rule — a player-off (id or guest name) — matching `MatchService.java:216-221` exactly. This closes the regression discovered during Phase 97 discussion: because `MatchEventTable` seeds its rows straight from existing events with no filtering, an imported OUT-only substitution (shipped by plan 97-01) previously made its entire match's event grid unsaveable.
- The `On:` field's `PlayerSelect` call (inside the single shared `EventPlayerField` definition, covering both the desktop table and the mobile card stack) now passes `placeholder="None"`, mirroring the Assist select's existing pattern exactly — an intentionally empty incoming-player selection now reads as a deliberate, valid choice rather than a forgotten field.
- Both changes are pinned by new tests in `MatchEventTable.test.tsx`: a player-off-only substitution row now saves (mutation stub called, no incoming-player message rendered), and the `On:` control renders the `None` placeholder text when no incoming player is selected.
- The existing player-off-required regression test (MATCH-09 no-regression) passes unmodified, proving the change narrowed the rule rather than deleting substitution validation altogether.
- Full CLAUDE.md frontend gate green: lint clean, 443/443 unit tests across 42 files (baseline 441 + 2 new, zero regressions), build succeeds at 2,377 modules (unchanged from baseline).

## Task Commits

Each task was committed atomically:

1. **Task 1: A player-off-only substitution row is valid, end to end through the grid** - `2fd14d1c` (fix)
2. **Task 2: The empty On: selection reads as a choice, not a forgotten field** - `91ff042e` (feat)

**Plan metadata:** committed together with this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md (this SUMMARY's own commit).

_Note: This is a `type: execute` plan, not TDD — no RED/GREEN/REFACTOR cycle applies._

## Files Created/Modified

- `frontend/src/features/match/MatchEventTable.tsx` - Deleted the `hasPlayerOn` validation branch; added `placeholder="None"` to the `On:` field's `PlayerSelect` call
- `frontend/src/features/match/MatchEventTable.test.tsx` - New invariant test pinning the player-off-only save path; new test pinning the `None` placeholder render; existing player-off-required test left unmodified

## Decisions Made

- D-97-05 and D-97-06 implemented exactly as locked in `97-CONTEXT.md` — no deviation from the planned validation change or the placeholder addition.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 97 is now fully executed (both plans 97-01 and 97-02 complete). `IMPT-14` is `Complete` in `.planning/REQUIREMENTS.md` — this was the last plan declaring it, so the shared-ID gate (#2388) cleared via `requirements.ready-ids` → `requirements.mark-complete`.
- **Not yet resolved:** the real-browser human-check for UC-3/UC-4/D-97-04 (wrap behavior, guest-marker styling, full-prominence/no-dimming for an OUT-only substitution row) recorded in `97-01-SUMMARY.md` is still deferred to end-of-phase UAT, per the developer's earlier checkpoint decision. Recorded in `.planning/WINDOWS.md` (kind: `unrun-verify`).
- Per CLAUDE.md's "Phase completion is NOT automatic — verify the checkbox" rule, this SUMMARY does not claim Phase 97's ROADMAP checkbox should flip yet — that runs through `/gsd-verify-work`, which will also harvest the deferred UC-3/UC-4/D-97-04 human-check from 97-01.

---
*Phase: 97-csv-import-out-only-substitution*
*Completed: 2026-09-17*

## Self-Check: PASSED

- FOUND: frontend/src/features/match/MatchEventTable.tsx
- FOUND: frontend/src/features/match/MatchEventTable.test.tsx
- FOUND commit 2fd14d1c (Task 1) in `git log --oneline --all`
- FOUND commit 91ff042e (Task 2) in `git log --oneline --all`
- Re-ran acceptance criteria: `MatchEventTable.test.tsx` 16/16 pass; `hasPlayerOn` and "Player on is required" have zero occurrences in `MatchEventTable.tsx`; `placeholder="None"` appears exactly twice (Assist select + On: select); `select.tsx` has zero diff.
- Re-ran plan-level verification: `cd frontend && npm run lint && npm run test && npm run build` — lint clean, 443/443 tests across 42 files (baseline 441 + 2 new, zero regressions), build succeeds at 2,377 modules.
