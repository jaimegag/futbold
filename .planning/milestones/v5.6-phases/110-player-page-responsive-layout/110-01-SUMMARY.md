---
phase: 110-player-page-responsive-layout
plan: 01
subsystem: ui
tags: [react, tailwind, responsive, dropdown, filter-row]

# Dependency graph
requires:
  - phase: 109-pitch-view
    provides: the page-level filterRow constant (view Select + Season/Tournament MultiSelectDropdown) lifted to PlayerDetailPage.tsx, and the folded todo naming the crop
provides:
  - VIEW-16 fixed end-to-end: below md the player-page filter row stacks (view Select on its own row, the Season/Tournament dropdown on the row beneath), each full column width
  - Red-first test F1 pinning which element carries the stacking classes for Tournament, Season and All Time
  - A real-browser proof, at the Task 1 blocking checkpoint, that the Tournament and Season menus open fully inside the viewport at 320/360/390px in all three layouts (manager, session-viewer, token)
  - The D-04 branch decision (page-local fix sufficient; shared MultiSelectDropdown untouched)
affects: [110-02, any future player-detail filter-row change, MultiSelectDropdown callers]

# Actuals (#2632)
actuals:
  tokens: 1388
  tasks: 2
  commits: 4
  plan_head_before: 4d00262cf2453fde0721df1634e8e0a81abf7be9
  plan_head_after: 2a900de776e6654e61e6048e41f42d66e8299817

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Stack-below-md filter row: flex-col -> md:flex-row, matching /matches' convention, applied once to a shared constant both page layouts render"
    - "Page-local fix first (D-04): change only the page's own filterRow classes before touching a shared component; the shared component gains an opt-in prop only if a real-browser check proves it's still needed"

key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "Branch A taken (Task 2): the developer's checkpoint reply is CLAUDE.md's 'no change' answer — 'Dropdown check: pass' and 'Long tournament name check: checkbox stays vertically aligned between the two line[s]'. No crop, no overflow; the only D-05 miss (centred checkbox) is one the developer is content with. multi-select-dropdown.tsx stays byte-identical to the phase base — the D-04 opt-in prop (narrowColumn) was not built, and no multi-select-dropdown.test.tsx was created."
  - "D-05's 'checkbox level with the first line' truth is waived by the developer at the checkpoint. The planner's code-read prediction (an option row centring its checkbox, giving roughly a 12px offset on a wrapped label) held, and the developer accepted the centred checkbox as-is rather than triggering Task 2's opt-in route."
  - "VIEW-16's REQUIREMENTS.md verification width was changed 320px -> 360px by the orchestrator (commit fefba849) during the checkpoint. The developer judged 320px unrealistic — no phone in active use is that narrow, and the fixed-357px trading card plus the Match History button crop at 320px regardless, pre-existing and out of this phase's scope. Consequently the end-of-phase UAT spot-checks for /cards, /stats, /matches (and any re-checks) use 360px + desktop, not 320px."
  - "VIEW-16 marked Complete in REQUIREMENTS.md (gsd_run query requirements.mark-complete) — it is exclusive to this plan (110-02 owns VIEW-17 only), so no shared-ID gate blocks it."

requirements-completed: [VIEW-16]

coverage:
  - id: D1
    description: "Below 768px (md) the player-page filter row stacks: the view Select sits on its own row, full column width, with the Season or Tournament dropdown on the row beneath, also full width. From 768px up the row returns to Phase 109's side-by-side layout. Holds in the manager, session-viewer and token layouts (D-01, D-02, D-03)."
    requirement: VIEW-16
    verification:
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#F1: VIEW-16 — below md the filter row stacks: one row holds the view Select and the dropdown, each full-width, for Tournament, Season and All Time (110 D-01, D-02, D-03)"
        status: pass
    human_judgment: true
    rationale: "jsdom cannot observe real stacking/cropping (CLAUDE.md 'UI Components'). F1 pins which element carries which class; the layout claim itself was proven by the developer at the Task 1 blocking-human checkpoint (real browser, 320/360/390/767/768px, all three layouts) — already confirmed, not deferred."
  - id: D2
    description: "At 320px (and 360, 390px) the Tournament and Season menus open fully inside the viewport in all three layouts — no crop, no horizontal overflow, no label spilling past the menu edge (SC-1)."
    requirement: VIEW-16
    verification:
      - kind: manual_procedural
        ref: "Task 1 blocking-human checkpoint — developer measured with the M one-liner in DevTools at 320/360/390/767/768px and desktop; reply: 'Dropdown check: pass'"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine; this is exactly the class of claim only a real browser can prove, and it was proven at the Task 1 checkpoint, not left pending."
  - id: D3
    description: "The shared MultiSelectDropdown stays byte-identical to the phase base — Branch A (D-04): the page-local fix was sufficient, so no opt-in prop, no new test file, and no other caller (/cards, /stats, /matches, PlayerTradingCard) is touched."
    verification:
      - kind: other
        ref: "git diff --quiet d948b87ec5b1a4b67ffcdaa13a9a1f27738e748a -- frontend/src/components/ui/multi-select-dropdown.tsx"
        status: pass
      - kind: other
        ref: "git diff --name-only d948b87ec5b1a4b67ffcdaa13a9a1f27738e748a -- frontend backend (lists only PlayerDetailPage.tsx and PlayerDetailPage.test.tsx)"
        status: pass
    human_judgment: false
  - id: D4
    description: "CLAUDE.md frontend gate (lint, full unit suite, build) is green."
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint"
        status: pass
      - kind: unit
        ref: "npm --prefix frontend run test (46 test files, 564 tests)"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run build (tsc -b && vite build)"
        status: pass
    human_judgment: false
  - id: D5
    description: "/cards, /stats and /matches filter rows are unchanged by this plan, and their spot-check at 320px-equivalent (now 360px per the width-decision above) and desktop is queued for end-of-phase UAT, not yet performed."
    verification: []
    human_judgment: true
    rationale: "workflow.human_verify_mode is end-of-phase; these spot-checks are collected into 110-UAT.md rather than checked mid-flight. Pending, not passed."

# Metrics
duration: ~55min active (Task 1 ~40min including red-first F1, implementation, gate, and checkpoint prep) + operator checkpoint wait + ~15min (Task 2: branch classification, full frontend gate re-run, SUMMARY)
completed: 2026-09-27
status: complete
---

# Phase 110 Plan 1: Player-Page Filter Row Stacking (VIEW-16) Summary

**Stacked-below-`md` filter row on `/players/{id}` (mirroring `/matches`), proven crop-free at 320/360/390px in a real browser, with the shared `MultiSelectDropdown` left untouched (D-04 branch A).**

## Performance

- **Duration:** ~55min active on Task 1 + operator checkpoint window + ~15min on Task 2
- **Completed:** 2026-09-27T20:03:13Z
- **Tasks:** 2
- **Files modified:** 2 (`PlayerDetailPage.tsx`, `PlayerDetailPage.test.tsx`)

## Accomplishments

- The player-page `filterRow` constant now stacks below `md`: the view `Select` and the Season/Tournament dropdown each span the full 357px-capped column below 768px, and return to Phase 109's side-by-side row at `md` and up — one markup change, rendered by both the manager/session-viewer and token layouts.
- Red-first test F1 pins which element carries the stacking classes for the Tournament, Season and All Time states; it failed on a class assertion (not a query error) before the change, then 22 passed.
- A real-browser checkpoint (blocking, never auto-approved) measured the Tournament and Season menus in all three layouts at 320/360/390/767/768px and desktop — no crop, no overflow. The developer's reply took Branch A: the shared `MultiSelectDropdown` needed no opt-in prop.
- VIEW-16 marked `Complete` in `REQUIREMENTS.md`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Stack the player-page filter row below `md`, red-first F1** - `e092fa1e` (feat)

Between Task 1 and Task 2, the orchestrator committed a documentation-only change during the checkpoint:

- `fefba849` (docs) — VIEW-16 verification width in `.planning/REQUIREMENTS.md` changed 320px → 360px, per the developer's checkpoint feedback that 320px is unrealistic (see Decisions above). Not a code change; not part of this plan's task work.
- `b6d3d988` (docs) — the matching ROADMAP.md SC-1 verification-width correction (320px → 360px), companion to `fefba849`. Also orchestrator work, not a task commit.

2. **Task 2: Branch A — no source change; full frontend gate green** - no code commit (branch A changes no files; see acceptance criteria below)

**Plan metadata:** `2a900de7` (docs: complete 110-01 plan)

Measured commit count for this plan (`git rev-list --count 4d00262c..2a900de7`, per the #3968 ledger protocol): **4** — `e092fa1e`, `fefba849`, `b6d3d988`, `2a900de7`. Only the first is a task-code commit; the middle two are the orchestrator's companion docs corrections during the checkpoint window, and the last is this plan's own metadata commit.

## Files Created/Modified

- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - `filterRow`'s inner row: `flex-col` below `md`, `md:flex-row` at `md` and up; `SelectTrigger` `w-full md:w-40`; both dropdown wrappers `w-full md:w-auto md:flex-1 md:min-w-0`; one added comment sentence citing 110 D-01/D-02.
- `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` - new test F1 (22 passed, was 21 + 1 failed red-first).

## Decisions Made

See `key-decisions` in the frontmatter above (Branch A rationale, D-05 waiver, and the 320→360px verification-width change) — not repeated here to avoid drift between the two copies.

## Deviations from Plan

None - plan executed exactly as written. Task 2's branch decision (A vs. B) was the plan's own designed fork, not a deviation; the developer's checkpoint reply routed it to Branch A, so no source files changed in Task 2 and no new test file was created, exactly as the plan's Branch A instructions specify ("Change no source file... Skip to step 4").

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Checkpoint Resolution (Task 1 → Task 2)

**Developer's verbatim reply to the Task 1 blocking-human checkpoint:**

> Dropdown check: pass
> Long torunament name check: checkbox stays vertically aligned between the two line name

**Orchestrator's interpretation, stated to the developer and accepted:** this is the plan's "no change" answer — no crop, no overflow; the only D-05 deviation is the centred checkbox (the planner's predicted ~12px offset), which the developer is content with. Branch A taken: `multi-select-dropdown.tsx` stays byte-identical to the phase base (verified: `git diff --quiet d948b87ec5b1a4b67ffcdaa13a9a1f27738e748a -- frontend/src/components/ui/multi-select-dropdown.tsx` exits 0); no `narrowColumn` prop, no `multi-select-dropdown.test.tsx`.

**Additional operator decisions recorded at the checkpoint:**
- The developer judged a 320px viewport unrealistic (no phone in active use is that narrow; the fixed-357px trading card and the Match History button crop there regardless, pre-existing and out of this phase's scope). The orchestrator changed VIEW-16's verification width in `.planning/REQUIREMENTS.md` from 320px to 360px (commit `fefba849`).
- Therefore the end-of-phase UAT spot-checks for Task 2's queued items (`/cards`, `/stats`, `/matches` filter rows, and any re-checks) use **360px** (plus desktop), not 320px.

## Full Frontend Gate (Task 2, both branches required)

Run against the working tree with only Task 1's two files differing from the phase base (`d948b87ec5b1a4b67ffcdaa13a9a1f27738e748a`):

- `npm --prefix frontend run lint` — clean, exit 0, no eslint errors.
- `npm --prefix frontend run test` — **46 test files, 564 tests, all passed** in a single non-parallel-flaky run (no need to fall back to `--no-file-parallelism`).
- `npm --prefix frontend run build` — `tsc -b && vite build` succeeded, 2380 modules transformed, no `error TS`.

Scope diff confirmed exactly two files differ from the phase base under `frontend/`/`backend/`:
```
frontend/src/features/player-detail/PlayerDetailPage.test.tsx
frontend/src/features/player-detail/PlayerDetailPage.tsx
```
No dependency was added (`package.json` / `package-lock.json` unchanged).

## UAT Queue (deferred to `110-UAT.md`, `workflow.human_verify_mode: end-of-phase`)

Per Task 2's branch-A queueing (SC-2's browser half is pending, not passed):

1. On `/cards`, `/stats` and `/matches`, at **360px** (per the width decision above) and desktop:
   - each filter row renders as it did before this phase;
   - each dropdown opens with its whole menu visible and no horizontal page scroll;
   - option checkboxes stay centred on their rows (expected — these pages do not opt in to any narrow-column treatment, since Branch A added none).
2. Findings recorded as text only; no screenshot or DOM dump of a real player's page is committed.

Branch A does not require a Task-2-side re-check of the player page's own dropdown (SC-1 was already proven at the Task 1 checkpoint); only the "other pages unchanged" half of SC-2 remains queued.

## Next Phase Readiness

- VIEW-16 is fully resolved and marked `Complete` in `REQUIREMENTS.md`.
- 110-02 (VIEW-17, the Pitch view sizing fix) is independent — different files (`PositionPitchCard`, `PlayerPitchView.tsx`), no shared state with this plan's `filterRow` change.
- Outstanding before phase close: the `110-UAT.md` spot-checks above, `git mv` of the folded todo `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` to `completed/` by hand (per CLAUDE.md — `close_phase_todos` does not run after `/gsd-verify-work`), and confirming the ROADMAP Phase 110 checkbox by hand once verification passes.

---
*Phase: 110-player-page-responsive-layout*
*Completed: 2026-09-27*

## Self-Check: PASSED

- `[ -f frontend/src/features/player-detail/PlayerDetailPage.tsx ]` → FOUND
- `[ -f frontend/src/features/player-detail/PlayerDetailPage.test.tsx ]` → FOUND
- `[ ! -f frontend/src/components/ui/multi-select-dropdown.test.tsx ]` → CONFIRMED ABSENT (Branch A)
- `git log --oneline --all --grep="110-01"` → returns `e092fa1e feat(110-01): stack the player-page filter row below md (VIEW-16)`
- Acceptance criteria for Task 1 and Task 2 (Branch A) re-checked above: all PASS.
