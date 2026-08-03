---
phase: 76-match-events-timeline
plan: 01
subsystem: ui
tags: [sketch-gate, design-contract, lucide, svg, match-events, timeline]

# Dependency graph
requires:
  - phase: 75-table-design-rollout
    provides: "v4.0 visual language (maroon #8b1c1c header, rounded-md radius-clipped shell, #f8fafc page bg, Phase 75 card-stack surface bg-white rounded-md border p-3) that this sketch's D-04 shell and D-13 card-stack reuse"
provides:
  - "Human-approved throwaway HTML sketch (timeline-desktop.html, timeline-mobile.html) satisfying the MATCH-11 sketch gate"
  - "APPROVED-SKETCH.md — binding design contract for 76-02 through 76-04, recording the D-03 amendment (custom football SVG for GOAL) and the D-11 pick (Offset A, 24px/0.55)"
affects: [76-02-PLAN.md, 76-03-PLAN.md, 76-04-PLAN.md]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sketch-first MATCH-11 gate: throwaway self-contained HTML (no CDN, no build step, fabricated data) reviewed and approved by a human before any React is written — same pattern as Phases 71/72/75"
    - "When human approval combines/amends sketch variants rather than picking one outright, the sketch HTML is updated to render the actual approved combination in its own commit BEFORE the design-contract doc is written, so the contract never describes an unrendered treatment (established in Phase 75-01, reapplied here for the GOAL glyph amendment)"

key-files:
  created:
    - .planning/phases/76-match-events-timeline/sketch/timeline-desktop.html
    - .planning/phases/76-match-events-timeline/sketch/timeline-mobile.html
    - .planning/phases/76-match-events-timeline/sketch/APPROVED-SKETCH.md
  modified: []

key-decisions:
  - "D-03 amended: cards/substitution keep the sketched Variant A lucide glyphs (RectangleVertical amber #f59e0b / red #dc2626, ArrowLeftRight slate #0f172a); GOAL is a custom hand-drawn football SVG (stroke #8b1c1c), not a lucide icon — neither lucide Goal (reads as a pennant flag) nor CircleDot (generic circle) read as a football at 18px, and Volleyball/Dribbble were also shown and rejected"
  - "D-11 decided: Offset A — 24px indent, 0.55 opacity — for the playerless 'Opponent goal'/'Own goal' entries; Offset B (40px/0.35) rejected"
  - "D-01 and D-09 restated as closed-on-evidence per 76-CONTEXT.md and not reopened by this gate"
  - "D-14's read-only-branch deletion range restated as MatchEventTable.tsx:214-255 (not 214-260) for the downstream build plans"

requirements-completed: [MATCH-11]

# Metrics
duration: ~15min active work (across a human-review checkpoint interval)
completed: 2026-08-01
---

# Phase 76 Plan 01: Match Events Timeline Sketch Summary

**Human-approved throwaway HTML mockup of the match-events timeline (D-04 shell, single-column offset opponent/own-goal entries, one-line substitution pairs, muted assist sub-lines, null-minute divider) with a custom football SVG glyph replacing the rejected lucide `Goal`/`CircleDot` candidates, and a recorded design contract binding 76-02 through 76-04.**

## Performance

- **Duration:** ~15 min active work (build + amendment + contract), with a human-review interval in between for the checkpoint
- **Started:** 2026-08-01T09:45:30-04:00
- **Completed:** 2026-08-01T16:07:09-04:00
- **Tasks:** 3 (Task 1 build, Task 2 human-verify checkpoint, Task 3 record contract)
- **Files modified:** 3 (2 created in Task 1, both amended in a follow-up commit, 1 created in Task 3)

## Accomplishments

- Built two throwaway, self-contained HTML sketches (zero CDN/remote assets, fabricated data only) covering the full MATCH-11 surface: the timeline baseline (10-entry event set), a zero-events empty state, D-03 icon/tint candidate sets, D-11 offset/dim candidate sets, the D-06/D-08 mode switch in both states, and — on the mobile file — the D-09 375px stress test, the D-13 edit-grid card-stack, and the D-15 sticky bottom action bar.
- Human review approved the sketch with two picks, one of which was a split/amended decision rather than a straight pick: cards and substitution kept the sketched Variant A lucide glyphs, but the GOAL glyph was rejected entirely (both `Goal` and `CircleDot` read poorly at 18px) in favor of a custom hand-drawn football SVG shown as a third option alongside two other rejected lucide candidates (`Volleyball`, `Dribbble`).
- Following the Phase 75-01 precedent, updated both sketch files to render the actual approved combination (football goal + Variant A cards/sub + Offset A) in their baseline/timeline sections, in a dedicated commit, before writing the design contract — so `APPROVED-SKETCH.md` describes only what the sketch actually shows.
- Recorded `APPROVED-SKETCH.md` as the binding design contract for 76-02 through 76-04, including the exact custom SVG geometry for the GOAL glyph, the exact D-11 indent/opacity values, and full No-Regress / Out-of-Scope sections carried forward from `76-CONTEXT.md`.
- Zero React files touched at any point (`git status --porcelain frontend/` verified empty after every commit).

## Task Commits

Each task was committed atomically:

1. **Task 1: Build the throwaway desktop + mobile timeline sketches** - `efc891c` (feat)
2. **Task 2: Human approval checkpoint** - no code commit (human-verify gate; picks relayed by the coordinator after review)
2b. **Amendment: render the approved icon + offset combination** - `cc336d6` (feat) — required before Task 3 per the Phase 75-01 "render the combination before writing the contract" precedent
3. **Task 3: Record the approved design contract** - `0e49c1c` (docs)

**Plan metadata:** (this commit, following SUMMARY.md)

## Files Created/Modified

- `.planning/phases/76-match-events-timeline/sketch/timeline-desktop.html` - Desktop sketch: baseline timeline (approved combination), zero-events state, D-03/D-11 historical comparison sections (labelled Approved/Rejected), D-06/D-08 mode switch, and the D-03 amendment write-up
- `.planning/phases/76-match-events-timeline/sketch/timeline-mobile.html` - Mobile 375px sketch: D-09 stress test (approved combination), D-13 edit-grid card-stack, D-15 sticky bottom action bar
- `.planning/phases/76-match-events-timeline/sketch/APPROVED-SKETCH.md` - Binding design contract for 76-02 through 76-04

## Decisions Made

- **D-03 (amended):** GOAL glyph is a custom inline SVG (football outline, stroke `#8b1c1c`), not a lucide icon. Cards/substitution use lucide `RectangleVertical` (amber `#f59e0b` / red `#dc2626`) and `ArrowLeftRight` (`#0f172a`), unchanged from the sketch's Variant A.
- **D-11:** Offset A — 24px indent, 0.55 opacity — for the playerless "Opponent goal"/"Own goal" entries.
- Both picks are recorded in `APPROVED-SKETCH.md` with exact, build-ready values (SVG path data, hex colors, px/opacity) so 76-02 does not need to re-open the sketch HTML to extract them.

## Deviations from Plan

### Auto-fixed / Coordinator-directed Issues

**1. [Human-directed amendment, not a Rule 1-3 auto-fix] GOAL glyph changed from a lucide icon to a custom SVG**
- **Found during:** Task 2 (human-verify checkpoint)
- **Issue:** The plan's D-03 as written in `76-CONTEXT.md` specified "lucide-react glyphs, colour-coded by event type" for all four event types. Human review of the two sketched lucide candidates (`Goal`, `CircleDot`) rejected both as not reading as a football at the actual render size.
- **Fix:** Per the coordinator's explicit relay of the human's decision, added a custom hand-drawn football SVG (exact geometry supplied) as the approved GOAL glyph, scoped to that one event type only — cards/substitution keep their lucide icons. Both sketch files were updated to render this in their baseline/timeline sections (own commit, `cc336d6`, per the Phase 75-01 "render the combination before writing the contract" pattern), and `APPROVED-SKETCH.md` documents the amendment explicitly with the exact SVG path data and the rationale (neither lucide candidate read as a ball; `Volleyball`/`Dribbble` were also shown and rejected).
- **Files modified:** `timeline-desktop.html`, `timeline-mobile.html`, `APPROVED-SKETCH.md`
- **Committed in:** `cc336d6` (sketch update), `0e49c1c` (contract)

---

**Total deviations:** 1 (human-directed design amendment during the checkpoint, not an autonomous Rule 1-3 fix)
**Impact on plan:** Necessary to make the design contract match what was actually approved. No scope creep — the amendment is scoped to a single glyph and is fully documented so 76-02 does not need to guess or re-derive it.

## Issues Encountered

None beyond the amendment above. The `Bash` tool's cwd resets between calls meant an early verification pass using relative paths silently no-opped (ran from an unrelated `node_modules` directory); re-run with absolute paths confirmed all checks pass.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `APPROVED-SKETCH.md` is ready to be `read_first` by `76-02-PLAN.md` through `76-04-PLAN.md` — it carries concrete, build-ready values for every open question (D-03 amended glyph set + amendment rationale, D-11 offset/dim) plus the full set of locked decisions (D-01, D-02, D-05 through D-10, D-12 through D-15) restated for the build, No-Regress Conventions, and an Out-of-Scope section.
- No blockers. `git status --porcelain frontend/` remains empty — 76-02 is the first plan in this phase authorized to touch `frontend/`.

---
*Phase: 76-match-events-timeline*
*Completed: 2026-08-01*

## Self-Check: PASSED

- FOUND: `.planning/phases/76-match-events-timeline/sketch/timeline-desktop.html`
- FOUND: `.planning/phases/76-match-events-timeline/sketch/timeline-mobile.html`
- FOUND: `.planning/phases/76-match-events-timeline/sketch/APPROVED-SKETCH.md`
- FOUND commit `efc891c` (Task 1)
- FOUND commit `cc336d6` (amendment)
- FOUND commit `0e49c1c` (Task 3)
- `git status --porcelain frontend/` confirmed empty
