---
phase: 72-match-view-redesign
plan: 01
subsystem: ui
tags: [sketch, design-contract, match, scoreboard]

# Dependency graph
requires:
  - phase: 71-roster-redesign
    provides: sketch-first gate pattern (throwaway HTML → human-verify → APPROVED-SKETCH.md design-contract-of-record)
provides:
  - Human-approved throwaway HTML sketch of the redesigned MatchScoreboard (both orientations, W/L/D badge, no-score placeholder, muted status pill, mobile)
  - APPROVED-SKETCH.md — binding design contract for 72-02 (single maroon-stripe accent, score-anchor layout, resolved typography/glyph, no-regress conventions)
affects: [72-02]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sketch-first design gate (D-11) — throwaway static HTML approved by a human before any React"
    - "APPROVED-SKETCH.md as design-contract-of-record, superseding UI-SPEC discretion defaults where explicitly noted"

key-files:
  created:
    - .planning/phases/72-match-view-redesign/sketch/scoreboard.html
    - .planning/phases/72-match-view-redesign/sketch/APPROVED-SKETCH.md
  modified: []

key-decisions:
  - "Accent: Option A — 4px maroon #8b1c1c top stripe. Platinum #b8b8c8 explicitly DROPPED on the light card (desaturates to grey; only worked on the dark trading card)."
  - "Layout refinement (approved at gate): score is the sole in-flow element, anchored to the team-name vertical center; W/L/D badge floats below and pens sub-line floats above, neither displacing the score."
  - "Our-team name inked near-black deep maroon #450a0a as a subtle ownership cue — a text tint, NOT a second brand accent (the stripe remains the sole accent)."
  - "No-score glyph: en-dash –; status pill neutral/muted; names text-only, no logos; orientation follows D-02 (HOME us-left, AWAY us-right, null us-left)."

requirements-completed: [MATCH-04, MATCH-05]

# Metrics
duration: ~20min (across the blocking human-verify checkpoint + 2 sketch-iteration rounds)
completed: 2026-07-23
---

# Phase 72 Plan 01: Scoreboard Sketch & Approval Summary

**Human-approved throwaway HTML sketch of the redesigned MatchScoreboard — maroon-stripe accent (platinum dropped on the light card) and a score-anchored layout (badge floats below, pens above) recorded as the binding design contract for the React build.**

## Performance
- **Duration:** ~20 min active, spanning the blocking human-verify checkpoint and two human-driven sketch-iteration rounds.
- **Completed:** 2026-07-23
- **Tasks:** 3/3
- **Files:** 2 created (both under `sketch/`)

## Accomplishments
- Built a self-contained `scoreboard.html` mockup (fabricated data only) rendering every decided dimension at once: Completed·Home (us left), Completed·Away (us right), Completed·Loss+penalties, Scheduled/no-score, an accent-choice comparison, and a ~375px mobile example.
- Human reviewed and iterated across two rounds: (1) accent legibility — platinum read as grey on the light card, so it was dropped and the choice narrowed to two clearly-maroon options; Option A (top stripe) chosen. (2) score alignment — score re-anchored to the team-name center with the badge/pens floated so they don't displace the score.
- Recorded the approved direction + resolved discretion values + no-regress conventions in `APPROVED-SKETCH.md`. The D-11 gate is satisfied; 72-02 may proceed.

## Task Commits
1. **Task 1: Build throwaway scoreboard sketch** — `fc8a62b` (feat)
2. **(Iteration round 1) clearer maroon accent options, drop platinum** — `965bc61` (feat)
3. **(Iteration round 2) score-anchor layout; badge/pens float** — `422a126` (feat)
4. **Task 3: Record approved design contract** — `56247e0` (docs)

_Task 2 (checkpoint:human-verify) required no code commit — it was the blocking approval gate; the human iterated on the sketch between Task 1 and Task 3._

## Files Created/Modified
- `.planning/phases/72-match-view-redesign/sketch/scoreboard.html` — throwaway scoreboard mockup: both orientations, in-scoreboard W/L/D badge, no-score `–` placeholder, muted read-only status pill (Scheduled + Completed), maroon-stripe accent, narrow-viewport example.
- `.planning/phases/72-match-view-redesign/sketch/APPROVED-SKETCH.md` — the binding design contract for 72-02.

## Decisions Made
See `key-decisions` in frontmatter — accent (maroon stripe, platinum dropped), score-anchor layout, our-team ink tint, no-score glyph, orientation.

## Deviations from Plan
None — plan executed as written. The blocking checkpoint worked as designed: sketch built (Task 1), human iterated across two rounds, contract recorded (Task 3) once explicit approval ("lgtm") + the Option-A accent pick were relayed.

## Issues Encountered
None.

## User Setup Required
None.

## Next Phase Readiness
- `APPROVED-SKETCH.md` is the design contract 72-02 must read first and implement against, including where it refines the 72-UI-SPEC discretion defaults.
- No React/component files were modified — `MatchDetailPage.tsx` and the new `MatchScoreboard.tsx`/`.test.tsx` remain to be created in 72-02.

---
*Phase: 72-match-view-redesign*
*Completed: 2026-07-23*

## Self-Check: PASSED
- FOUND: `.planning/phases/72-match-view-redesign/sketch/scoreboard.html`
- FOUND: `.planning/phases/72-match-view-redesign/sketch/APPROVED-SKETCH.md`
- FOUND: `.planning/phases/72-match-view-redesign/72-01-SUMMARY.md`
- sketch contains `b8b8c8`, `#8b1c1c`, `THROWAWAY SKETCH`, both `scheduled`/`completed`
- APPROVED-SKETCH.md begins with "Approved" + date, states single accent, no-regress conventions present
