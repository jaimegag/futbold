---
phase: 111-copy-link-feedback
plan: 02
subsystem: ui
tags: [react, css-grid, layout, gap-closure]
gap_ids: [G-111-4]

# Dependency graph
requires:
  - "111-01: GetLinkDialog's Copy/Copied feedback (SHARE-03)"
provides:
  - "GetLinkDialog's URL+Copy row and title stay inside the dialog at 360px and on desktop (G-111-4)"
affects: []

# Actuals (#2632)
actuals:
  tokens: 1911
  tasks: 2
  commits: 2
  plan_head_before: def2141b3ffd75952a8badad27ae437cdfbdfa07
  plan_head_after: fed1ee8ad470aaf2062cf2d11ebf64276661daec

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "min-w-0 on a CSS-grid item to defeat its default min-width:auto content-based floor (Phase 92-04 pattern, reused here for DialogContent's implicit grid column)"
    - "pr-8 on a DialogTitle to clear DialogContent's absolutely positioned close button (Phase 92-04 pattern)"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/GetLinkDialog.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - .planning/phases/111-copy-link-feedback/111-UI-SPEC.md

key-decisions:
  - "G-111-4 root cause: DialogContent is display:grid with one implicit auto column; GetLinkDialog's space-y-4 div is that column's grid item and had no min-w-0, so the column grew to the URL row's 304px min-content and spilled past the 278px content box at 360px. The input's own min-w-0 (Phase 111 original) was inert because the grid item above it never constrained the row."
  - "Fix is two classes, both the Phase 92-04 pattern, both local to GetLinkDialog: min-w-0 on the space-y-4 grid item, and pr-8 on DialogTitle (a name-independent close-button clearance, not a longest-name check — the collision band moves with viewport width, so no single name is worst-case)."
  - "M (the real-browser one-liner) replaces 111-01-PLAN.md's R. R measured the row against itself (scrollWidth vs clientWidth at 320px) and could never see a row wider than the dialog. 111-01-PLAN.md stays unedited as the executed record; 111-UI-SPEC.md's UC-4 is amended and a new UC-6 added (this plan, Task 2)."

patterns-established:
  - "C9/C10 test shape: pin WHICH element carries a layout-critical class (via Array.from(dialog.children).find(el => el.contains(textbox))), assert it is NOT the more obvious-but-wrong element (textbox.parentElement), and red-check by removing only that class — jsdom has no layout engine, so these tests can only prove class placement, never the layout claim itself."

requirements-completed: [SHARE-03]

coverage:
  - id: D1
    description: "At 360px and on desktop, in both Copy and Copied states, the URL row and the Copy/Copied button end inside DialogContent's content box (G-111-4)"
    requirement: "SHARE-03"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C9"
        status: pass
      - kind: human
        ref: "111-02-PLAN.md Task 1 human-check, steps 1-2, 5 (M)"
        status: pass
    human_judgment: true
    rationale: "jsdom cannot see a button sticking out of a dialog; the only proof is the real-browser M measurement, run and approved in this plan."
  - id: D2
    description: "No player name can run under the close button at any width (titleRoom >= 0)"
    requirement: "SHARE-03"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#C10"
        status: pass
      - kind: human
        ref: "111-02-PLAN.md Task 1 human-check, step 2 (M titleRoom)"
        status: pass
    human_judgment: true
    rationale: "titleRoom is a real-browser measurement against the close button's computed position; jsdom has no layout engine."
  - id: D3
    description: "The copy-failure message and the confirm-regenerate/Generate views stay inside the dialog at 360px"
    requirement: "SHARE-03"
    verification:
      - kind: human
        ref: "111-02-PLAN.md Task 1 human-check, steps 3-4 (M alertOver/contentOver)"
        status: pass
    human_judgment: true
    rationale: "Same real-browser-only measurement as D1/D2."
  - id: D4
    description: "Only the two GetLinkDialog files changed from the phase base; components/ui/dialog.tsx, package.json and package-lock.json are untouched"
    verification:
      - kind: other
        ref: "git diff --name-only b9a16fcbc7d1ed9f011d0724bd1bfbc4b2e25ad1 -- frontend backend"
        status: pass
    human_judgment: false
  - id: D5
    description: "The CLAUDE.md frontend gate is green: lint, the full unit suite, and the build"
    verification:
      - kind: other
        ref: "cd frontend && npm run lint && npm run test && npm run build"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-09-29
status: complete
---

# Phase 111 Plan 02: Copy Link Dialog Overflow Fix (G-111-4) Summary

**`min-w-0` on GetLinkDialog's CSS-grid item (not the input, which was already correct) and `pr-8` on the dialog title fix a real overflow the original UAT one-liner couldn't see — proven this time by a real-browser measurement against the dialog's content box, red-checked, and approved by the developer at 360px and desktop in both Copy and Copied states.**

## Performance

- **Duration:** ~15 min (across two sessions: Task 1 executed and reached the blocking-human checkpoint; this continuation ran Task 2 after "approved")
- **Started:** 2026-09-29 (plan_head_before `def2141b`)
- **Completed:** 2026-09-29
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- Root-caused and fixed G-111-4: DialogContent (`components/ui/dialog.tsx`) is `display:grid` with one implicit auto column. GetLinkDialog's `space-y-4` wrapper is that column's grid item and had no `min-w-0`, so the column grew to the URL row's 304px min-content (200px intrinsic input + gap + 96px Copy button) and spilled 26px past the 278px content box at 360px. The input's own `min-w-0` from the original Phase 111 plan was inert — it constrains a flex item, not the grid item above it.
- Fix mirrors the Phase 92-04 `PlayerMatchBreakdownDialog` pattern exactly: `min-w-0` on the grid item, `pr-8` on `DialogTitle`. Neither touches `components/ui/dialog.tsx` (shared by every dialog) or the input/button classes (D-01/D-02 kept as shipped).
- Two new tests, C9 and C10, pin which element carries each class — not just that the class exists somewhere. C9 explicitly asserts the grid item is NOT `textbox.parentElement` (the flex row), since `min-w-0` there is the exact inert placement the original bug shipped.
- Both fixes were red-checked by removing the class in isolation and confirming an assertion failure (not a query error), then restored.
- The real-browser M one-liner replaces the original UAT's R, which measured the row's `scrollWidth` against its own `clientWidth` and could never detect a row wider than the dialog itself. M measures every element's right edge against `DialogContent`'s actual content-box right edge.
- Developer approved with M lines quoted at every required step (red-check, Copy/Copied at 360, copy-failure, one optional Regenerate view, Copy/Copied at desktop 1280). Every pass inequality held.
- `.planning/phases/111-copy-link-feedback/111-UI-SPEC.md`'s UC-4 amended to name the 360px width, the grid item, and the content-box measurement; new UC-6 records the title contract.

## Task Commits

Each task was committed atomically:

1. **Task 1: `min-w-0` grid-item fix + `pr-8` title + C9/C10 red-checked + frontend gate + blocking-human checkpoint** — `2637b4eb` (fix) — completed in the prior session, developer replied "approved"
2. **Task 2: Amend UC-4, add UC-6, record the measured proof** — `fed1ee8a` (docs)

**Plan metadata:** this SUMMARY committed separately after this file (see below).

## Files Created/Modified

- `frontend/src/features/roster/GetLinkDialog.tsx` — `space-y-4` wrapper (DialogContent's grid item) gained `min-w-0` with an explanatory comment; `DialogTitle` gained `className="pr-8"` with an explanatory comment; the URL-row comment reworded to say the input's `min-w-0` only works because the grid item above it also carries `min-w-0`.
- `frontend/src/features/roster/GetLinkDialog.test.tsx` — two new tests (C9, C10) appended to the `SHARE-03: copy link feedback` describe, plus an explanatory comment on the jsdom-vs-real-browser split.
- `.planning/phases/111-copy-link-feedback/111-UI-SPEC.md` — UC-4's contract cell rewritten (360px, grid item, content-box measurement); new UC-6 row for the title, added directly after UC-5.

## Decisions Made

See `key-decisions` in the frontmatter. In short: the fix is the Phase 92-04 pattern applied to a second dialog, kept local to `GetLinkDialog.tsx`, and the measuring tool (M) permanently replaces the original UAT's blind self-comparison (R) as the phase's contract for this row.

## Verification Evidence

### Task 1 red-checks (quoted from the prior session's evidence)

**Red-check a (grid item `min-w-0` removed):** exactly 1 failed (C9), 18 passed.
```
AssertionError: expected false to be true
```
on `expect(gridItem?.classList.contains('min-w-0')).toBe(true);`. Class restored, rerun confirmed 19/19.

**Red-check b (title `pr-8` removed):** exactly 1 failed (C10), 18 passed.
```
AssertionError: expected false to be true
```
on `expect(title.classList.contains('pr-8')).toBe(true);`. Class restored, rerun confirmed 19/19.

### Frontend gate (Task 1)

`cd frontend && npm run lint && npm run test && npm run build` — lint clean, **46 files / 578 tests passed on the default (parallel) run** (no `--no-file-parallelism` rerun needed), build clean (`tsc -b && vite build`, exit 0).

### Scope diff (Task 1)

`git diff --name-only b9a16fcbc7d1ed9f011d0724bd1bfbc4b2e25ad1 -- frontend backend` listed exactly the two `GetLinkDialog` files; `components/ui/dialog.tsx` untouched. Hunks landed at old lines 240, 248 and 295, all inside the 236-300 window the plan bounded.

### Real-browser measurement (M) — developer's reply "approved", M lines verbatim by step

**Step 1 — red-check, grid item `min-w-0` removed live in the browser (360px):**
```json
{"width":360,"label":"Copy","rowOver":27,"buttonOver":27,"alertOver":null,"contentOver":27,"dialogOverflowX":3,"inputWidth":201,"buttonWidth":96,"titleRoom":-2}
```
M saw the defect: `rowOver` +27 against the diagnosis's predicted +26 — a 1px rounding difference, not a discrepancy. This is the read the original UAT one-liner R could never produce (R compared the row to itself and always reported 0).

**Step 2 — shipped fix, 360px, Copy label:**
```json
{"width":360,"label":"Copy","rowOver":0,"buttonOver":0,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":174,"buttonWidth":96,"titleRoom":24}
```

**Step 2 — shipped fix, 360px, Copied label:**
```json
{"width":360,"label":"Copied","rowOver":0,"buttonOver":0,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":174,"buttonWidth":96,"titleRoom":24}
```

**Step 3 — copy-failure message, 360px:**
```json
{"width":360,"label":"Copy","rowOver":0,"buttonOver":0,"alertOver":0,"contentOver":0,"dialogOverflowX":0,"inputWidth":174,"buttonWidth":96,"titleRoom":24}
```

**Step 4 — the two optional Regenerate/Generate views, 360px (developer supplied one combined line, not split into 4a/4b — see Named Residuals):**
```json
{"width":360,"label":null,"rowOver":null,"buttonOver":null,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":null,"buttonWidth":null,"titleRoom":24}
```

**Step 5 — desktop 1280px, Copy label:**
```json
{"width":1280,"label":"Copy","rowOver":0,"buttonOver":0,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":358,"buttonWidth":96,"titleRoom":24}
```

**Step 5 — desktop 1280px, Copied label:**
```json
{"width":1280,"label":"Copied","rowOver":0,"buttonOver":0,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":358,"buttonWidth":96,"titleRoom":24}
```

**Reading:** every pass inequality holds (`rowOver <= 0`, `buttonOver <= 0`, `contentOver <= 0`, `dialogOverflowX 0`, `buttonWidth >= 96`, `inputWidth > 0`, `titleRoom >= 0`) at every step of the shipped fix, in both label states, at both the 360px narrow reference and on desktop. G-111-4 is closed.

## Named Residuals (recorded, not fixed — CLAUDE.md calibration rule 2)

1. **Step 4 ambiguity.** The developer's reply carried a single combined line for Step 4 rather than separate 4a (confirm-regenerate) and 4b (Generate view) lines, so it is unclear whether the one measurement taken covers the confirm step, the Generate view, or both. Both sub-views were explicitly optional in the plan ("Both are optional: skip either one, and say so"). `contentOver: 0` on the one line that was captured is a pass regardless of which view it came from, but a future session touching either of those two views should re-measure both explicitly rather than assume this residual covers them.
2. **Step 1's `titleRoom: -2` is not evidence about the shipped state.** It was taken with the grid-item fix deliberately removed live in the browser (the red-check), a state where the grid column grows and pulls the close button along with it, changing `titleRoom` incidentally. It says nothing about `pr-8`'s effect — that is what Steps 2-5 measure (`titleRoom: 24` throughout, shipped).

Both residuals are non-blocking: every pass condition in the plan's `must_haves.truths` held in the shipped-state measurements (Steps 2-5), and G-111-4's core claim (the row and button end inside the dialog) is proven at both required widths in both label states.

## Issues Encountered

None. The plan executed exactly as scoped; Task 1's fix and tests needed no deviation, and Task 2 is a documentation-only recording step.

## User Setup Required

None.

## Next Phase Readiness

- G-111-4 is closed: the fix is shipped, tested, red-checked, gated, and proven in a real browser at both the narrow reference width and desktop, in both button label states.
- Per this plan's `<output>` instructions and CLAUDE.md: `/gsd-verify-work 111` should re-test UAT test 4 at 360px using M; the ROADMAP Phase 111 checkbox should be confirmed by hand (not trusted from an automatic "marked complete" message); and `.planning/todos/pending/` should be checked for any todo with `resolves_phase: 111`. None of these three steps are performed by this plan — they are the orchestrator's / next session's responsibility per the plan's explicit scope (`Do NOT modify ROADMAP.md, STATE.md or REQUIREMENTS.md` was also imposed on this execution).
- `111-01-PLAN.md` is left unedited as the executed record; its one-liner `R` is superseded by this plan's `M`, and that supersession is recorded in `111-UI-SPEC.md`'s amended UC-4 and this SUMMARY — not by editing `111-01-PLAN.md` itself.

---
*Phase: 111-copy-link-feedback*
*Completed: 2026-09-29*

## Self-Check: PASSED

- FOUND: `frontend/src/features/roster/GetLinkDialog.tsx`
- FOUND: `frontend/src/features/roster/GetLinkDialog.test.tsx`
- FOUND: `.planning/phases/111-copy-link-feedback/111-UI-SPEC.md`
- FOUND: commit `2637b4eb` in `git log --oneline --all`
- FOUND: commit `fed1ee8a` in `git log --oneline --all`
