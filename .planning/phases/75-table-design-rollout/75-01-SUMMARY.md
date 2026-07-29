---
phase: 75-table-design-rollout
plan: 01
subsystem: ui
tags: [design-sketch, tailwind, css, table-design, sketch-gate]

# Dependency graph
requires:
  - phase: 71-roster-redesign
    provides: "The approved maroon-header table treatment (#8b1c1c header, #fdecec labels, rounded-md radius-clipped shell, neutral rows, #f8fafc page bg, 3px maroon title underline, Compact A card density) that this plan rolls out"
provides:
  - "Human-approved design contract (APPROVED-SKETCH.md) resolving D-12 (matches row tint: retuned Pass A) and D-15 (tournament mobile card: Candidate A)"
  - "Throwaway HTML mockups (tables-desktop.html, tables-mobile.html) demonstrating the approved treatment with fabricated data"
affects: [75-02-plan, 75-03-plan, 75-04-plan, 75-05-plan]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sketch-first gate: throwaway static HTML mockup + human review before any React is written (mirrors Phase 71/72)"
    - "Row-tint retuning: same hue, lower opacity (rgba at 0.05) instead of Tailwind's bg-*-50 utility scale"
    - "Semantic-row cue combination: tint + bold together, rather than choosing a single option from a pre-set menu"

key-files:
  created:
    - .planning/phases/75-table-design-rollout/sketch/tables-desktop.html
    - .planning/phases/75-table-design-rollout/sketch/tables-mobile.html
    - .planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md
  modified: []

key-decisions:
  - "D-12 matches row tint: RETUNED Pass A — rgba(34,197,94,0.05) / rgba(239,68,68,0.05) / rgba(245,158,11,0.05) for W/L/D rows; badge column colors unchanged; SCHEDULED rows stay untinted"
  - "D-12 standings our-team row: TINTED + BOLD combination (bg-muted/50 kept, font-weight:700 added) — a human-directed merge of two separately-rendered variants, explicitly rejecting the left-marker/badge alternative"
  - "D-15 tournament mobile card: Candidate A (roster Compact A mirror — name + Edit/Delete icons in the top row, format/season/date underneath)"

patterns-established:
  - "When human approval combines two sketch variants rather than picking one, update the sketch HTML to render the actual approved combination (in a separate commit) before writing the design-contract doc, so the contract never describes an unrendered treatment"

requirements-completed: [TBL-01]

# Metrics
duration: 2h21m (includes checkpoint wait for human review)
completed: 2026-07-28
---

# Phase 75 Plan 01: Table Design Rollout Sketch Summary

**Human-approved design contract for the table design rollout: matches rows get a retuned low-opacity W/L/D tint, standings' our-team row keeps its tint but also goes bold, and the tournament mobile card follows the roster's Compact-A pattern.**

## Performance

- **Duration:** 2h21m elapsed (899b5a5 to 89a9060), including a checkpoint pause for human sketch review
- **Started:** 2026-07-28T19:37:52-04:00
- **Completed:** 2026-07-28T21:59:04-04:00
- **Tasks:** 3 (1 auto, 1 checkpoint:human-verify, 1 auto)
- **Files modified:** 3 created (tables-desktop.html, tables-mobile.html, APPROVED-SKETCH.md)

## Accomplishments
- Built two throwaway, self-contained HTML mockups (no build step, no CDN, fabricated "Riverbend Spring Cup" data) rendering all four D-12 variant sets on desktop and both D-15 candidates plus the match card-stack and standings horizontal-scroll on mobile.
- Got explicit human approval with three concrete picks, including a picked combination (tint + bold on the standings our-team row) that wasn't offered as a single pre-set option — updated the sketch to actually render that combination before writing the contract.
- Recorded `APPROVED-SKETCH.md` as the binding, build-ready design contract for 75-02 through 75-05, with exact CSS values, No-Regress conventions, and an explicit Out of Scope section.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build the throwaway desktop + mobile table sketches** - `899b5a5` (feat)
2. **Task 2: Human approval checkpoint** - no code commit (human-verify gate; picks relayed by the orchestrator)
   - Follow-up: **Render the approved standings tint+bold combination** - `9517159` (feat) — added after approval, since pick 2 combined two variants that weren't rendered together in the original sketch
3. **Task 3: Record the approved design contract** - `89a9060` (docs)

**Plan metadata:** (this commit, docs: complete plan)

## Files Created/Modified
- `.planning/phases/75-table-design-rollout/sketch/tables-desktop.html` - Matches tinted/neutral/retuned (2 passes) comparison, standings our-team-row tinted/bold/marker-badge/tinted+bold comparison, and a combined single-page pairing
- `.planning/phases/75-table-design-rollout/sketch/tables-mobile.html` - Match card-stack (/matches + tournament-detail variants), tournament card Candidate A vs B, standings horizontal-scroll
- `.planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md` - The binding design contract for 75-02 through 75-05

## Decisions Made
- **D-12 (matches):** Retuned Pass A won — neither today's `bg-*-50` values nor fully neutral. Same hues, lower opacity, so the scanning value survives without fighting the maroon header.
- **D-12 (standings):** The human asked for a combination not pre-rendered as a single option — tint (today's `bg-muted/50`) AND bold together, explicitly rejecting the left-marker/badge cue. The sketch was updated post-approval (separate commit `9517159`) to render this combination directly, so the design contract doesn't describe an unrendered treatment.
- **D-15 (tournament card):** Candidate A — consistent with the roster's already-shipped Compact A mobile card pattern, minimizing new visual vocabulary.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed literal "Status" word from tables-mobile.html prose**
- **Found during:** Task 1 automated verification
- **Issue:** The plan's automated verify script asserts `! grep -qi "Status" tables-mobile.html` (D-14 — the match card drops the status field entirely, including in commentary). Descriptive prose in two places used the word "Status" while explaining its removal, which itself violated the checked invariant.
- **Fix:** Reworded both occurrences to describe the removal without using the literal word (e.g. "the old scheduling-state field is dropped entirely").
- **Files modified:** `.planning/phases/75-table-design-rollout/sketch/tables-mobile.html`
- **Verification:** Re-ran the plan's automated verify block; `! grep -qi "Status"` now passes.
- **Committed in:** `899b5a5` (part of Task 1 commit — fixed before the initial commit, not a separate commit)

**2. [Rule 2 - Missing functionality, orchestrator-directed] Rendered the approved standings tint+bold combination in the sketch**
- **Found during:** After the human-verify checkpoint, when the coordinator relayed a picked combination (tint + bold) that had not been rendered as a single variant in the original four-set sketch.
- **Issue:** `APPROVED-SKETCH.md` would have described a treatment (`bg-muted/50` + bold) that no rendered HTML variant showed, undermining the sketch-first gate's purpose (the approved contract should trace to something actually reviewed).
- **Fix:** Added a fourth, explicitly labeled "(d) APPROVED — Tinted + Bold" variant to `tables-desktop.html`'s standings section and updated the combined-page section to use it, per the coordinator's explicit request to do this as a separate commit before writing the contract.
- **Files modified:** `.planning/phases/75-table-design-rollout/sketch/tables-desktop.html`
- **Verification:** Re-ran the plan's automated verify block after the edit; all assertions still pass. `grep -c "our-tinted-bold"` confirms the new class is used in both the labeled variant and the combined page.
- **Committed in:** `9517159` (separate commit, as requested)

---

**Total deviations:** 2 (1 auto-fixed bug, 1 orchestrator-directed addition)
**Impact on plan:** Both were necessary for the artifact to be internally consistent and pass its own stated verification. No scope creep — zero `frontend/` files were touched by either fix.

## Issues Encountered
None beyond the two items above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `APPROVED-SKETCH.md` is the binding, build-ready contract for 75-02 (`/matches` restyle), 75-03 (`/tournaments` restyle), 75-04 (tournament detail: `LeagueStandingsTable` + `<MatchTable>` reuse), and 75-05 (mobile card-stacks) — all three open questions (D-12 matches, D-12 standings, D-15) are resolved with exact CSS/Tailwind values, so none of those plans need to re-open a design decision.
- No blockers. `git status --porcelain frontend/` remained empty throughout this plan — zero React was written, satisfying the plan's hard boundary.

---
*Phase: 75-table-design-rollout*
*Completed: 2026-07-28*
