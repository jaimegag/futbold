---
phase: 98-player-card-mobile-polish
plan: 02
subsystem: ui
tags: [react, tailwind-container-queries, matchmedia, tanstack-table, position-breakdown, roster]

# Dependency graph
requires:
  - phase: 96-position-vocabulary-import-translation
    provides: LCM/RCM pitch coordinates the phone-sizing branch must keep legible
provides:
  - "Phone-gated (< 640px viewport) container-relative pitch dot sizing in PositionBreakdownTable's PitchView, byte-unchanged desktop formula"
  - "Right-aligned roster Actions column header, exact-aligned over PlayerRowActions' button row"
affects: [stats-page, roster-page]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
actuals:
  tokens: 3422
  tasks: 2
  commits: 4
  plan_head_before: 9b5b5e9a45b96c9e9edb570c8f39f89ba01c2c07

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Reactive window.matchMedia viewport gate (MediaQueryList change listener + cleanup), modeled on PlayerTradingCard.tsx's device-fixed canShareFiles probe but made reactive for orientation changes"
    - "CSS container queries (container-type: inline-size + cqw units) for phone-only proportional sizing, gated on viewport rather than container width to keep a fluid desktop grid byte-unchanged"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.test.tsx

key-decisions:
  - "D-98-06/D-98-08 implemented exactly as locked: the phone/desktop split gates on window.matchMedia('(max-width: 639.98px)') — the viewport, never the pitch card's own fluid container width — so a many-column desktop grid can never misfire into the phone formula."
  - "Kept fully separate numeric variables per branch (size/fontSize for desktop, dotSizeCqw/labelSizeCqw/valueSizeCqw for phone) so no comparison ever coerces a unit-suffixed cqw string against a bare number, per the plan's explicit coercion-bug caution."
  - "D-98-10/D-98-11/D-98-12 implemented exactly as locked: only columns.tsx's header property changed to a function; PlayerRowActions, SortableHeader, MatchTable, and TournamentTable are all provably untouched (verified by diff and grep)."

patterns-established:
  - "None new beyond the two above — both are phone-only presentation branches with no shared infrastructure added, per the plan's own 'zero blast radius' framing."

requirements-completed: [STAT-17, ROST-10]

coverage:
  - id: D1
    description: "Pitch dot diameter, position-code label, and value label all scale in cqw units below the 640px viewport breakpoint, via a reactive matchMedia gate"
    requirement: "STAT-17"
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#renders the phone-branch dot width in cqw units and the desktop branch in px"
        status: pass
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#keeps every dot labelled on the phone branch, using cqw-based label sizing, including the smallest reachable percentage"
        status: pass
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx#shows the phone value label (rendered in cqw units) for a top dot and hides it for a far-below-threshold dot"
        status: pass
    human_judgment: false
  - id: D2
    description: "Desktop pitch rendering stays byte-unchanged (D-98-08): the exact pre-phase expressions '21 + (entry.pct / denom) * 26' and 'size >= 34' are preserved verbatim, and D-15's DOT_ALPHA = 0.55 lock is untouched"
    requirement: "STAT-17"
    verification:
      - kind: other
        ref: "grep -c '21 + (entry.pct / denom) \\* 26' and grep -c 'size >= 34' and grep -c 'const DOT_ALPHA = 0.55' against PositionBreakdownTable.tsx — each returns exactly the expected count"
        status: pass
    human_judgment: false
  - id: D3
    description: "At 360px and 390px every pitch dot (including LCM/RCM) renders with a legible position code, the dots read as visibly large relative to the pitch at both widths, and the 1280px desktop pitch is pixel-identical to its pre-phase rendering"
    requirement: "STAT-17"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine and cannot observe cqw resolution, rendered pixel size, or visual legibility (CLAUDE.md § UI Components). This executor context has no mcp__claude-in-chrome__* browser tool access, so the plan's own <human-check> real-browser proof is deferred to an end-of-phase UAT session with Chrome tooling, matching the precedent set by 90-04/90-07/92-04/94-03. The demo/dev environment is not currently staged for this specific check; the phone-formula source constants (12-27cqw dot, floor label) are the concrete artifact for that session to validate."
  - id: D4
    description: "The roster Actions column header renders in a right-aligned wrapper div inside the header cell, distinct from the header cell element itself"
    requirement: "ROST-10"
    verification:
      - kind: unit
        ref: "PlayerTable.test.tsx#renders the Actions header label inside a right-aligned wrapper, not on the header cell itself"
        status: pass
      - kind: unit
        ref: "PlayerTable.test.tsx#still hides the actions column and its header entirely when canWrite is false"
        status: pass
    human_judgment: false
  - id: D5
    description: "The fix has zero blast radius: PlayerRowActions' button alignment, SortableHeader's flexRender path, and both sibling actions columns (MatchTable, TournamentTable) are provably untouched"
    requirement: "ROST-10"
    verification:
      - kind: other
        ref: "git diff --stat against PlayerRowActions.tsx/SortableHeader.tsx/MatchTable.tsx/TournamentTable.tsx (empty) plus grep -c 'justify-end'/'flexRender'/\"header: 'Actions'\" against each"
        status: pass
    human_judgment: false
  - id: D6
    description: "The roster Actions header visually sits directly above the row's action icon buttons at 360px and 390px, with no residual offset"
    requirement: "ROST-10"
    verification: []
    human_judgment: true
    rationale: "jsdom cannot compute rendered pixel alignment between the header wrapper and PlayerRowActions' button row (CLAUDE.md § UI Components — assert the negative in tests, verify real alignment in a browser). No mcp__claude-in-chrome__* tool access in this executor context; deferred to the same end-of-phase UAT session as D3."

duration: 8min
completed: 2026-09-19
status: complete
---

# Phase 98 Plan 2: Pitch Diagram Phone Sizing & Roster Header Alignment Summary

**Pitch dots on the Stats page now scale in `cqw` units below a 640px viewport (byte-unchanged above it), and the roster table's Actions header is right-aligned to sit exactly over its row buttons — both fixed via TDD with mechanism-only tests, both visual claims deferred to an end-of-phase real-browser check.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-09-19T02:41:29Z
- **Completed:** 2026-09-19T02:48:51Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- STAT-17: `PitchView`'s dot diameter, position-code label, and value label now branch on a reactive `window.matchMedia('(max-width: 639.98px)')` gate — `cqw` units below it (resolving against the pitch box via `container-type: inline-size`), the exact pre-phase `px` formula at and above it. The `21 + (entry.pct / denom) * 26` / `size >= 34` desktop expressions and D-15's `DOT_ALPHA = 0.55` lock are preserved verbatim.
- ROST-10: the roster Actions column's `header` is now a render function (`() => <div className="text-right">Actions</div>`) instead of a plain string, aligning the label against the same 8px `TableHead`/`TableCell` padding `PlayerRowActions`' `justify-end` button row already uses — a one-line, zero-blast-radius change.
- Both fixes shipped through a genuine RED→GREEN TDD cycle: the RED commits fail for the correct reason (unit/px, not cqw; header cell itself, not a wrapper), confirmed by running the tests before writing any implementation.
- Full frontend gate (`npm run lint && npm run test -- --no-file-parallelism && npm run build`) green throughout: 448 tests passing, zero lint errors, `tsc -b` clean.

## Task Commits

Each task committed as a RED→GREEN pair (no REFACTOR commit needed — both implementations were minimal on first pass):

1. **Task 1: Container-relative pitch dot sizing below 640px (STAT-17)**
   - `7ddfe10` (test) — RED: 3 failing tests for cqw units, cqw-based label sizing (including the smallest dot), and the numeric value-label threshold
   - `a9327fa` (feat) — GREEN: phone-gated `useIsPhoneViewport()` hook, `container-type: inline-size` on the pitch box, branched dot/label/value sizing
2. **Task 2: Right-align the roster Actions header over its buttons (ROST-10)**
   - `841ce6a` (test) — RED: failing test asserting the alignment wrapper is not the header cell itself
   - `c4195c0` (feat) — GREEN: `header: () => <div className="text-right">Actions</div>`

**Plan metadata:** (this commit, following)

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` — added `PHONE_MEDIA_QUERY`, `useIsPhoneViewport()`, `container-type: inline-size` on the pitch box, and the branched dot/label/value sizing formulas
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — 3 new tests asserting the phone-branch mechanism (unit, label sizing, value threshold)
- `frontend/src/features/roster/columns.tsx` — actions column `header` changed from a string to a right-aligning render function
- `frontend/src/features/roster/PlayerTable.test.tsx` — 2 new tests asserting the alignment wrapper's identity and the `canWrite: false` absence case

## Decisions Made

- Followed D-98-06 through D-98-12 exactly as locked in `98-CONTEXT.md` — no deviation from the specified constants, breakpoint, or file scope.
- Chose the plan's suggested formula constants (`12 + (pct/denom)*15` cqw dot, `max(3.4, dotSizeCqw*0.30)` cqw label floor, `dotSizeCqw*0.26` cqw value font, `dotSizeCqw >= 19.6` threshold) without nudging them — no real-browser session was available in this executor context to justify a discretionary adjustment per CONTEXT.md's "Claude's Discretion" note, so the anchored values ship as specified pending the deferred human-check.

## Deviations from Plan

None — plan executed exactly as written. Both tasks' acceptance criteria were verified in full (see Self-Check below) with no auto-fixes, no architectural questions, and no scope changes.

## TDD Gate Compliance

Both tasks carry `tdd="true"` and both completed the full RED→GREEN cycle with no REFACTOR commit (the GREEN implementation was already minimal and required no cleanup pass):

| Task | RED | GREEN | REFACTOR | Status |
|------|-----|-------|----------|--------|
| 1 (STAT-17) | `7ddfe10` — 3 tests failed for the correct reason (px/8.5px/7.5px instead of cqw) | `a9327fa` — same 3 tests pass, full suite green | — (none needed) | Pass |
| 2 (ROST-10) | `841ce6a` — 1 test failed (`expected null not to be null`, no `.text-right` wrapper existed) | `c4195c0` — test passes, full suite green | — (none needed) | Pass |

Both RED commits were independently re-run against the pre-implementation source and confirmed to fail specifically on the new assertion (not on an unrelated error), satisfying the intentional-RED requirement.

## Issues Encountered

**Initial test design produced two false-GREEN candidates before the true RED commit.** While drafting Task 1's RED tests, two of the three assertions ("every dot keeps its label" and "value label appears/is absent by threshold") initially passed against the *unmodified* pre-phase code, because: (1) every dot has always kept its position-code span regardless of size (D-98-07 preserves pre-existing behavior, not new behavior), and (2) the anchored phone-formula constants were deliberately chosen so the 360°/390px case's show/hide pattern coincides with today's desktop `size >= 34` threshold for the specific fixture data used. Per the TDD "Unexpected GREEN in RED phase" fail-fast rule, both tests were rewritten before implementing anything, adding an assertion on the label's `fontSize` CSS unit (`cqw`) so the tests can only pass once the new phone-branch code path has actually executed. Re-ran and confirmed genuine RED (all 3 failing for the correct reason) before proceeding to GREEN. No implementation code was touched during this correction — test-only.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- STAT-17 and ROST-10's mechanisms are both implemented, tested, and verified against every acceptance criterion in the plan (see Self-Check).
- **Two `<human-check>` real-browser proofs remain outstanding for phase-level verification** (D3 and D6 in the coverage block above): STAT-17's dot legibility/size at 360px and 390px, and ROST-10's header-to-button pixel alignment at the same widths. Neither can be proven in this executor context (no `mcp__claude-in-chrome__*` tool access) — matches the deferral pattern already recorded for 90-04, 90-07, 92-04, and 94-03. A Chrome-capable session should run the dev server, open `/stats` (Pitch view) and `/roster` as a manager, and check both at 360px/390px device-emulation widths per the plan's exact verification steps.
- No demo environment was specifically staged for this plan's human-check (unlike 90-04/90-07's `futbold_demo` precedent) — the phase-level UAT session should start the dev server fresh against local dev data, since both fixes are pure presentation and need no fabricated dataset.
- Plan 01 (CARD-20) and this plan (98-02) touch disjoint files and are both complete; the phase is ready for `/gsd-verify-work 98` once a browser-capable session covers the two deferred checks.

## Self-Check: PASSED

- `frontend/src/features/stats/PositionBreakdownTable.tsx` — FOUND, contains `cqw` (4 occurrences), `inline-size` (1), `639.98` (1)
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — FOUND, contains `matchMedia`
- `frontend/src/features/roster/columns.tsx` — FOUND, contains `text-right`
- `frontend/src/features/roster/PlayerTable.test.tsx` — FOUND, contains `text-right`
- `21 + (entry.pct / denom) * 26` present verbatim in `PositionBreakdownTable.tsx` — confirmed
- `size >= 34` present verbatim in `PositionBreakdownTable.tsx` — confirmed
- `const DOT_ALPHA = 0.55` present exactly once — confirmed
- `justify-end` in `PlayerRowActions.tsx` — exactly 1, unchanged — confirmed
- `flexRender` in `SortableHeader.tsx` — 3 occurrences, unchanged — confirmed
- `header: 'Actions'` in `MatchTable.tsx` and `TournamentTable.tsx` — 1 each, unchanged — confirmed
- Commit `7ddfe10` — FOUND in `git log --oneline`
- Commit `a9327fa` — FOUND in `git log --oneline`
- Commit `841ce6a` — FOUND in `git log --oneline`
- Commit `c4195c0` — FOUND in `git log --oneline`
- Full frontend gate (`npm run lint && npm run test -- --no-file-parallelism && npm run build`) — PASSED (448 tests, 0 lint errors, clean build)

---
*Phase: 98-player-card-mobile-polish*
*Completed: 2026-09-19*
