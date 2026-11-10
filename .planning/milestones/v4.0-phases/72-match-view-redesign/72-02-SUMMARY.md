---
phase: 72-match-view-redesign
plan: 02
subsystem: ui
tags: [match, scoreboard, status, react]

# Dependency graph
requires:
  - phase: 72-match-view-redesign
    plan: 01
    provides: APPROVED-SKETCH.md design contract (single maroon top-stripe accent, orientation rule, no-score glyph, no-regress conventions)
provides:
  - "MatchScoreboard — new presentational component: centered score (formatMatchScore), side-by-side team names, orientation flip, in-scoreboard W/L/D badge, single maroon-stripe accent"
  - "Read-only status pill on MatchDetailPage header (D-06), visible to all viewers"
  - "Manager status Select reduced to Scheduled/Completed with graceful legacy-CANCELLED rendering (D-07/D-08)"
affects: [73-readme-screenshot-refresh]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Score-side swap on formatMatchScore() inputs (not its formatting) to express orientation-correct leftTeamGoals-rightTeamGoals notation"
    - "Single-owner lift of resultBadge()/RESULT_CLASS from MatchDetailPage.tsx into MatchScoreboard.tsx, re-exported for reuse"

key-files:
  created:
    - frontend/src/features/match/MatchScoreboard.tsx
    - frontend/src/features/match/MatchScoreboard.test.tsx
  modified:
    - frontend/src/features/match/MatchDetailPage.tsx

key-decisions:
  - "Score notation kept as MatchScoreboard's single combined formatMatchScore() string (e.g. '1 (3) : 1 (2)') rather than APPROVED-SKETCH.md's separate floating 'pens above / badge below' anchor treatment — Task 1's action/acceptance criteria explicitly test the combined formatMatchScore output, so the simpler single-line notation was implemented as specified in 72-02-PLAN.md; the W/L/D badge still floats below the score row via a dedicated grid row so it never displaces the centered score/name alignment."
  - "Team-name sizing approximated the UI-SPEC's ~15px mobile / ~20px desktop target with Tailwind's text-sm/text-xl (14px/20px) rather than a custom px value, keeping to the project's utility-class conventions."
  - "Our-team name gets the #450a0a tint regardless of which side it renders on; the opponent side always stays default ink — matches APPROVED-SKETCH.md's 'ownership cue, not a second accent' framing."

requirements-completed: [MATCH-04, MATCH-05, MATCH-06]

# Metrics
duration: ~25min
completed: 2026-07-22
---

# Phase 72 Plan 02: MatchScoreboard Component + MatchDetailPage Integration Summary

**New presentational `MatchScoreboard` component (centered score, side-by-side names, home/away orientation flip, single maroon top-stripe accent, in-scoreboard W/L/D badge) replaces the old in-body Result section, plus a low-prominence read-only status pill and a Scheduled/Completed-only manager status Select with graceful legacy-CANCELLED handling.**

## Performance
- **Duration:** ~25 min
- **Completed:** 2026-07-22
- **Tasks:** 3/3
- **Files:** 2 created, 1 modified

## Accomplishments
- Built `MatchScoreboard.tsx` — a pure presentational component: three-column `name / score / name` grid, orientation per D-02 (`HOME`→us left, `AWAY`→opponent left, `null`→us left), a single 4px `#8b1c1c` top-stripe accent, deep-maroon `#450a0a` "our team" name tint, `formatMatchScore()` reuse (never reimplemented — swapped goals/penalty args, not its formatting, to keep the displayed score oriented `leftTeamGoals : rightTeamGoals`), truncating names with `title` tooltips, and the lifted `resultBadge()`/`RESULT_CLASS` shown only for `COMPLETED` matches with a score.
- Wrote `MatchScoreboard.test.tsx` (6 tests): HOME orientation + Win badge, AWAY orientation flip with swapped score notation, `null`-homeAway default, the neutral `–` no-score placeholder with no badge, penalty notation `"1 (3) : 1 (2)"`, and a `CANCELLED` match rendering without crashing/no badge.
- Integrated `<MatchScoreboard>` into `MatchDetailPage.tsx` in place of the old inline "Result" score `<span>`, deleted the now-dead local `RESULT_CLASS`/`resultBadge`/`hasScore`.
- Added a neutral `Badge variant="secondary"` read-only status pill next to the date, outside the `canWrite` guard — visible to managers and viewers alike, labeled "Scheduled"/"Completed"/"Cancelled" via a `STATUS_PILL_LABEL` lookup (D-06).
- Reduced the manager status `<Select>` to two unconditional options (Scheduled, Completed) plus a `{selectedStatus === 'CANCELLED' && ...}`-gated third item, so a legacy-cancelled match's trigger still shows its true value without offering Cancelled as a new choice (D-07/D-08); `selectedStatus` state type kept as `'SCHEDULED'|'COMPLETED'|'CANCELLED'`.
- Restyled the inline manager score form + status controls into a `border-t pt-4` section titled "Update result" under the scoreboard (D-09) — `scoreSchema`, `z.number()`+`valueAsNumber` registrations, and `showPenalty` derivation left byte-identical.
- Confirmed no-regress: `SquadPicker`/`PlayerStatsTable` still receive `matchStatus={match.status}` (2 occurrences); Squad/Events/Stats sections structurally untouched.
- Ran the full mandatory frontend gate: `npm run lint` (0 errors), `npm run build` (tsc + vite build clean), `npm run test` (23 files / 178 tests, all green, no flake this run).

## Task Commits
1. **Task 1: Create the MatchScoreboard component + tests** — `6e6ccf5` (feat)
2. **Task 2: Integrate scoreboard, status pill, and reduced Select into MatchDetailPage** — `50214ce` (feat)
3. **Task 3: Run the mandatory frontend gate** — no commit (verification-only task; gate was already green from Tasks 1-2, no fix needed)

## Files Created/Modified
- `frontend/src/features/match/MatchScoreboard.tsx` (created) — presentational scoreboard: orientation, centered `formatMatchScore()` notation, W/L/D badge, single accent, exports `resultBadge`/`RESULT_CLASS`.
- `frontend/src/features/match/MatchScoreboard.test.tsx` (created) — 6 unit tests covering orientation, no-score placeholder, penalty notation, and CANCELLED graceful rendering.
- `frontend/src/features/match/MatchDetailPage.tsx` (modified) — `<MatchScoreboard>` replaces the old Result score display; read-only status pill added; status `<Select>` reduced; manager controls restyled under the scoreboard; dead `RESULT_CLASS`/`resultBadge`/`hasScore` removed.

## Decisions Made
See `key-decisions` in frontmatter — combined single-line score notation over the sketch's split pens/badge anchor treatment (plan's explicit acceptance criteria governed), Tailwind text-sm/text-xl name sizing, and the always-applied our-team ink tint regardless of side.

## Deviations from Plan
None requiring escalation. One resolved ambiguity, documented above under Decisions Made: `APPROVED-SKETCH.md`'s "score anchor" refinement described a separate floating `pens {x}–{y}` sub-line above the score with a plain (non-parenthetical) main score line; `72-02-PLAN.md`'s Task 1 `<action>`/`<behavior>`/acceptance criteria instead explicitly specify and test `formatMatchScore()`'s single combined notation (`"1 (3) : 1 (2)"`). Followed the plan's concrete, testable instruction — the W/L/D badge still floats below the score via a separate grid row so it never displaces the score/name alignment, preserving the sketch's core "score doesn't move" intent without adding a redundant duplicate penalty display.

## Issues Encountered
None. `npm run test` full-suite run was green on the first attempt (no parallelism flake observed this run).

## User Setup Required
None.

## Next Phase Readiness
- MATCH-04, MATCH-05, MATCH-06 are implemented end-to-end and gate-verified.
- `MatchScoreboard.tsx` is a stable, screenshot-ready surface for Phase 73's README screenshot refresh (fully synthetic match data recommended per that phase's scope).
- Phase 72 (match-view-redesign) is now fully implemented across both plans (72-01 sketch gate, 72-02 build) — ready for `/gsd-verify-work`/UAT before the ROADMAP.md phase checkbox is flipped to complete.

---
*Phase: 72-match-view-redesign*
*Completed: 2026-07-22*

## Self-Check: PASSED
- FOUND: `frontend/src/features/match/MatchScoreboard.tsx`
- FOUND: `frontend/src/features/match/MatchScoreboard.test.tsx`
- FOUND: `.planning/phases/72-match-view-redesign/72-02-SUMMARY.md`
- FOUND commit: `6e6ccf5` (Task 1)
- FOUND commit: `50214ce` (Task 2)
