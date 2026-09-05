---
phase: 90-stats-page-product-pass
plan: 07
subsystem: ui
tags: [accessibility, avatar, refactor, gap-closure, browser-verification-completed]

# Dependency graph
requires:
  - phase: 90-06
    provides: the static defense-to-offense column order, group-coloured pitch bubbles, and the readable % + min minutes colour — the three code-level fixes this plan's live-browser re-check was written to observe
provides:
  - "WR-01 closed: avatarColorClass is the single exported definition of the palette-indexing rule, consumed by PlayerAvatar and TopPerformersTable's tie rows"
  - "IN-01 closed: both nullable AggregateStatsTable cell renderers read getValue() once"
  - "IN-02 closed: the mobile stat grid's 4-cell cap is documented in the file as deliberate"
  - "WR-02 closed: the mobile stat card carries a button role, tab index 0, and a key-down handler activating on Enter/Space, with the D-12 assertion extended to cover it"
  - "Demo environment reseeded, verified pointed at futbold_demo, and left running for the live-browser human-check this executor's tool context cannot perform"
affects: []

# Actuals (#2632)
actuals:
  tokens: 2500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Single exported palette-indexing helper (avatarColorClass) consumed by two call sites instead of two independent inline copies of the same expression"
    - "role=\"button\" + tabIndex + onKeyDown on an existing non-button wrapper, rather than converting to a <button> tag, to preserve truncation-safe markup (CLAUDE.md's two documented truncate-on-button/flex traps)"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/PlayerAvatar.tsx
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/AggregateStatsTable.tsx
    - frontend/src/features/stats/AggregateStatsTable.test.tsx

key-decisions:
  - "WR-01 divergence from the review's proposed fix, executed exactly as the plan specified: extracted avatarColorClass instead of extending PlayerAvatar's SIZE_CLASS map and rendering PlayerAvatar in the tie row, because that would add a platinum ring to a 24px circle that has none today, changing a UAT-passed surface."
  - "WR-02: gave the existing card wrapper a button role/tabIndex/onKeyDown rather than converting it to a <button> element, per the plan's explicit instruction and CLAUDE.md's truncate-on-button and truncate-on-flex history."
  - "Task 3's <human-check> could not be performed by this executor: invoking the claude-in-chrome skill returned the same explicit tool-unavailability message documented in 90-04-SUMMARY.md ('tools are enabled for this session, but not part of this agent context ... report back'). Followed the identical, already-established project precedent: run every automated check, reseed and verify the demo environment, leave it running, and defer the actual browser observation rather than fabricate one. This is also the standard behavior under workflow.human_verify_mode=end-of-phase (config.json's default, unset) — a <verify><human-check> block on a type=\"auto\" task is designed to be harvested by /gsd-verify-work's end-of-phase step, not necessarily performed inline by the executor."
  - "Deliberately did NOT run requirements.mark-complete for STAT-12, STAT-13 or STAT-14. The plan's own success_criteria requires 'real browser, real phone widths, fabricated data' evidence for all three, which this plan could not produce. Marking any of the three Complete without that evidence would repeat exactly the failure T-90-32 (this plan's own threat register) exists to prevent: a traceability table reading Complete for a requirement whose evidence does not exist. All three remain 'Gaps Found' pending a human or browser-capable session completing the deferred human-check."

requirements-completed: []

coverage:
  - id: D1
    description: "avatarColorClass is the sole exported definition of the palette-indexing rule; TopPerformersTable's tie row calls it instead of re-deriving PALETTE[(id >>> 0) % PALETTE.length] inline (WR-01)"
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/PlayerAvatar.test.ts (9 tests, unchanged, re-run green)"
        status: pass
      - kind: other
        ref: "grep -c 'avatarColorClass' PlayerAvatar.tsx TopPerformersTable.tsx -> 2/2; grep -c 'PALETTE\\[' TopPerformersTable.tsx -> 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both nullable AggregateStatsTable cell renderers (minPerGame, pctMinutes) read getValue() once into a local instead of calling it twice behind a non-null assertion (IN-01); the mobile grid's 4-stat cap is documented as deliberate in the file (IN-02)"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#renders the em-dash fallback for null minPerGame/pctMinutes after BrandTable adoption (E5 partial backstop) (pre-existing, re-run unmodified)"
        status: pass
      - kind: other
        ref: "grep -c 'getValue()!' AggregateStatsTable.tsx -> 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "The mobile stat card carries a button role, tab index 0, and activates on Enter and Space (Space suppresses the default scroll); ignores unrelated keys; the D-12 assertion is extended to confirm the truncating name element does not itself carry the button role (WR-02)"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#mobile card keyboard activation (WR-02) — 4 new tests (focusable/role, Enter, Space+preventDefault, ignores Tab)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#card-stack player name truncates on an inner SPAN, never the flex row or a button (D-12) — extended with the button-role negative assertion"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full frontend gate (lint, full unit suite, build) is green over the combined state of plans 90-05, 90-06 and 90-07"
    verification:
      - kind: unit
        ref: "npm run lint (clean, exit 0)"
        status: pass
      - kind: unit
        ref: "npm run test -- --no-file-parallelism (37 files, 343 tests — 4 more than 90-06's 339 baseline, matching the 4 new WR-02 tests)"
        status: pass
      - kind: unit
        ref: "npm run build (tsc -b && vite build, 2,375 modules, no error TS)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Demo environment reseeded and proven correct: non-zero player count, exactly 14 distinct position codes, standings sequence advanced past the seeded rows, both servers responding, backend process proven to carry the demo datasource"
    verification:
      - kind: other
        ref: "psql count(*) from players -> 13; psql count(distinct position) from player_match_position_minutes -> 14; psql team_standings_id_seq last_value -> 4; curl :5173/ -> 200; curl :8080/api/auth/me -> 401; ps eww on the :8080 PID contains futbold_demo"
        status: pass
    human_judgment: false
  - id: D6
    description: "The four UAT gaps (G-90-3a/b/c/d) are observed closed at 390px and 360px in a real browser, the keyboard activation is confirmed live, and STAT-12/13/14 carry real-browser evidence"
    requirement: "STAT-12, STAT-13, STAT-14"
    verification: []
    human_judgment: true
    rationale: "This executor's tool context has no browser-automation access — invoking the claude-in-chrome skill returned the explicit message that its tools are enabled for the session but not part of this agent context, and instructed reporting back rather than substituting. Per the project's own established precedent (90-04-SUMMARY.md hit the identical wall) and D-10's explicit rejection of a scratch-page substitute, no vitest assertion or fabricated observation is offered in place of the live-browser check. The demo environment is reseeded, verified, and left running for a human or browser-capable session to complete."

duration: ~40min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 07: Review Findings Closed, Live-Browser Re-Verification Set Up But Deferred (No Browser Tool Access)

**Closed the four remaining `90-REVIEW.md` findings (WR-01, IN-01, IN-02, WR-02) with tests-first fixes; reseeded and verified the `futbold_demo` environment for the mandatory live-browser re-check, but could not perform that check itself — this executor's tool context has no browser automation, confirmed by invoking the `claude-in-chrome` skill and receiving the same explicit unavailability message 90-04 already hit.**

## Performance

- **Duration:** ~40 min
- **Completed:** 2026-09-05
- **Tasks:** 3 (2 code tasks, 1 verification/environment-setup task)
- **Files modified:** 4

## Accomplishments

- **WR-01** — extracted `avatarColorClass(id)` as the sole exported definition of the palette-indexing rule from `PlayerAvatar.tsx` (unsigned-shift form preserved byte-for-byte, comment carried over). `TopPerformersTable.tsx`'s tie-row avatar now imports and calls it instead of re-deriving `PALETTE[(id >>> 0) % PALETTE.length]` inline; the `PALETTE` import was dropped from that file since nothing else in it needs the raw array. Diverged from the review's proposed fix (rendering `PlayerAvatar` itself with a new `xs` size) exactly as the plan instructed, because that would add a platinum ring to a 24px circle that has none today.
- **IN-01** — `AggregateStatsTable`'s two nullable cell renderers (`minPerGame`, `pctMinutes`) now read `getValue()` once into a local and branch on that local, removing the non-null-assertion double-read. Both em-dash fallbacks are unchanged.
- **IN-02** — added a comment immediately above the mobile stat grid stating the 4-cell cap (GP/Goals/Assists/Mins) is deliberate and naming `Min/Game`/`% Min` as the two optional desktop columns intentionally not surfaced there.
- **WR-02** — TDD (RED commit then GREEN commit): wrote four failing tests for keyboard activation, watched them fail against the pre-change card, then gave the existing card `<div>` a `role="button"`, `tabIndex={0}`, and a named `handleCardKeyDown` handler that activates the same `onRowClick` callback on Enter and on Space (Space also calls `preventDefault` to suppress the page-scroll) and ignores every other key. The card stays a `<div>`, never a `<button>` tag, per CLAUDE.md's two documented truncate-on-button/truncate-on-flex defects. The existing D-12 negative-assertion test was extended with one further check: the truncating name `<span>` does not itself carry the button role.
- A pre-existing `react-refresh/only-export-components` lint error on the newly-exported `avatarColorClass` (missed when task 1 was committed, only surfaced when task 2's `npm run lint` verify step ran) was fixed with the same `eslint-disable-next-line` already used for `PALETTE`/`initials` in that file.
- Ran the full frontend gate over the combined state of plans 90-05, 90-06 and 90-07: `lint` clean, `test -- --no-file-parallelism` 37 files / 343 tests (4 more than 90-06's 339, matching the 4 new WR-02 tests), `build` green at 2,375 modules with no `error TS`.
- Reseeded `futbold_demo` (`bash scripts/seed-demo.sh`) and re-verified the environment from scratch: 13 players, exactly 14 distinct position codes in `player_match_position_minutes` (confirms V14/D-14's `LW`/`RW` vocabulary is live), `team_standings_id_seq` at 4 (confirms 90-05's CR-01 sequence-reset fix took effect), frontend responding 200 at `:5173`, backend responding 401 at `:8080/api/auth/me` (up, unauthenticated — correct), and the running backend process's environment proven via `ps eww` to carry `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`.

## Task Commits

1. **Task 1: One definition of the avatar colour rule, and two tidy-ups (WR-01, IN-01, IN-02)** - `602199d` (fix)
2. **Task 2 (RED): failing tests for mobile card keyboard activation and D-12 role assertion (WR-02)** - `70a8b64` (test)
2. **Task 2 (GREEN): keyboard path for the mobile stat card (WR-02)** - `c82e4c4` (feat)
3. **Task 3: Re-verify all four gaps at phone width — environment set up and automated checks passed, live-browser observation deferred** - no code changes; verification results recorded in this SUMMARY, committed with the plan-metadata commit below.

**Plan metadata:** committed alongside this SUMMARY (see final commit).

## Files Created/Modified

- `frontend/src/features/roster/PlayerAvatar.tsx` - exports `avatarColorClass(id)`; component calls it instead of computing inline
- `frontend/src/features/stats/TopPerformersTable.tsx` - imports `avatarColorClass` instead of `PALETTE`; tie-row avatar span calls the helper
- `frontend/src/features/stats/AggregateStatsTable.tsx` - IN-01 single-read cell renderers; IN-02 deliberate-cap comment; WR-02 button role/tabIndex/`handleCardKeyDown` on the mobile card
- `frontend/src/features/stats/AggregateStatsTable.test.tsx` - 4 new WR-02 keyboard-activation tests; D-12 assertion extended with the button-role negative check

## Decisions Made

- WR-01 divergence executed exactly as the plan specified (see key-decisions above).
- WR-02's accessible-in-place approach (role/tabIndex/onKeyDown on the existing wrapper) executed exactly as the plan specified, never converting to a `<button>` tag.
- Task 3's `<human-check>` deferred rather than fabricated: this executor's context has no browser-automation tool access (confirmed by invoking the `claude-in-chrome` skill directly and receiving the documented unavailability message), matching 90-04's precedent exactly. All automatable work (full frontend gate, demo reseed, environment-assertion checks) was completed; the environment is left running for a human or browser-capable session.
- Deliberately did not mark STAT-12, STAT-13 or STAT-14 complete in `REQUIREMENTS.md` — see key-decisions above and Next Phase Readiness below.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `react-refresh/only-export-components` lint error on the new `avatarColorClass` export**
- **Found during:** Task 2's `npm run lint` verify step
- **Issue:** `PlayerAvatar.tsx`'s newly-exported `avatarColorClass` function (added in task 1) triggered the same fast-refresh lint rule that `PALETTE` and `initials` already carry a documented `eslint-disable-next-line` for, which task 1 omitted.
- **Fix:** Added the same `eslint-disable-next-line react-refresh/only-export-components` comment used by the file's other two non-component exports.
- **Files modified:** `frontend/src/features/roster/PlayerAvatar.tsx`
- **Verification:** `npm run lint` clean (exit 0).
- **Committed in:** `c82e4c4` (Task 2 GREEN commit)

### Named Residuals (calibration rule 2 — no further gap-closure round)

None surfaced beyond the four known gaps, because **no observation was made** — this plan's task 3 could not run the human-check that would surface a residual in the first place. This is not the same claim as "no residuals found"; it is "the check that finds residuals has not yet run." See Next Phase Readiness.

---

**Total deviations:** 1 auto-fixed (1 Rule-1 lint bug), plus 1 documented tool-availability limitation (not a Rule 1-4 deviation — the plan's own precedent from 90-04 already established this as the correct handling).
**Impact on plan:** No impact on the code fixes (WR-01, IN-01, IN-02, WR-02 are complete, tested, and verified). Impact on the plan's stated objective ("re-verify all four UAT gaps in a real browser") is real: that re-verification has not happened yet and cannot happen from this executor's context.

## Issues Encountered

**The live-browser human-check could not be performed.** This executor's tool context has no `mcp__claude-in-chrome__*` access. Invoking the `claude-in-chrome` skill directly returned: *"Claude in Chrome browser tools are enabled for this session, but they are not part of this agent context (its tool set was fixed before the browser connection completed, or its agent type does not include them). Do not attempt `mcp__claude-in-chrome__*` tool calls here — complete the task with the tools this context does have, or report back so the main conversation can drive the browser."* This is the identical wall 90-04-SUMMARY.md documented for the sketch-capture task. Per D-10 (a scratch page or vitest assertion is explicitly not acceptable evidence) and the established project precedent, no substitute was fabricated.

## User Setup Required

None - no external service configuration required. The `futbold_demo` database, the backend (one-shot `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`), and the frontend dev server are left running for whoever completes the deferred human-check — see below rather than a fresh setup being needed.

## Next Phase Readiness

**Phase 90 has no further plans** — this is the last plan in the phase directory. But the phase's own goal (real-browser, phone-width proof for STAT-12/13/14) is **not yet met**, because this plan's task 3 human-check has not been performed by any browser-capable session:

- `futbold_demo` is reseeded and verified live: 13 players, 14 distinct position codes (`LW`/`RW` present, no `LWB`/`RWB`), `team_standings_id_seq` = 4.
- The backend (PID on `:8080`) is proven via `ps eww` to carry `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo`.
- The frontend dev server responds 200 at `http://localhost:5173/`.
- The full `<human-check>` text from `90-07-PLAN.md` task 3 (390px and 360px checks across G-90-3a/b/c/d, the keyboard-activation live confirmation, and the final privacy-gate name check) is unexecuted and remains the single blocking step before `/gsd-verify-work` can harvest it and STAT-12/13/14 can move to `Complete` in `REQUIREMENTS.md`.
- **`REQUIREMENTS.md` STAT-12, STAT-13, STAT-14 are deliberately left at `Gaps Found`** — not advanced by this plan's `update_requirements` step, because the plan's own success criteria require real-browser evidence this plan could not produce. See key-decisions.
- **Next concrete step:** a session with real browser access (the human directly, or a future agent invocation with `mcp__claude-in-chrome__*` tools) must open `http://localhost:5173`, log in, and run the `<human-check>` embedded in `90-07-PLAN.md` task 3's `<verify>` block at 390px and 360px, then record the outcome (either directly, or via `/gsd-verify-work` harvesting it per `workflow.human_verify_mode=end-of-phase`). Only after that should `requirements.mark-complete` be run for STAT-12/13/14, and the gap-closure round formally closed.
- **When the human-check is done:** stop both servers and run `dropdb futbold_demo` (recreate any time with `bash scripts/seed-demo.sh`), per the plan's own instruction — not done here since the check has not happened.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED
- FOUND: frontend/src/features/roster/PlayerAvatar.tsx (modified)
- FOUND: frontend/src/features/stats/TopPerformersTable.tsx (modified)
- FOUND: frontend/src/features/stats/AggregateStatsTable.tsx (modified)
- FOUND: frontend/src/features/stats/AggregateStatsTable.test.tsx (modified)
- FOUND: commit 602199d (Task 1)
- FOUND: commit 70a8b64 (Task 2 RED)
- FOUND: commit c82e4c4 (Task 2 GREEN)
- All acceptance criteria for Tasks 1-2 re-verified passing per the coverage block above.
- Task 3's automated acceptance criteria (frontend gate, environment assertions) verified passing; the human-check acceptance criteria are explicitly NOT met — see Next Phase Readiness.

---

## Addendum — deferred live-browser re-check COMPLETED by the orchestrator (2026-09-05)

The body above is the executor's accurate record of *its own* run: it had no
`mcp__claude-in-chrome__*` access and correctly refused to fabricate an observation. The
orchestrating session does have browser access and performed the deferred `<human-check>`
immediately afterwards, against the same running demo environment the executor left in place.

**Environment, verified before observing anything:** the live backend process carried
`SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo` (read from `ps eww`, per
CLAUDE.md — never from `.env.local`). Chrome already held a valid manager session
(`GET /api/auth/me` → 200), so no credential was entered by the agent.

**How a true phone viewport was obtained.** `resize_window` did not change the viewport (the
window was fullscreen; `innerWidth` stayed 1728). The check was instead run inside a **same-origin
iframe** sized to 390px and then 360px: an iframe has its own viewport, so CSS media queries and
the layout engine resolve at the target width for real. This is a real layout-engine observation,
not the scratch-page substitute D-10 rejects.

### Results at 390px and 360px

| # | Check | Result | Evidence measured |
|---|---|---|---|
| 1 | G-90-3a static column order | PASS | Headers read identically across By Tournament / By Season / All Time. Column *set* differs (By Tournament shows 9 of 14); relative order identical every time: `GK, LB, LCB, CB, RCB, RB, LM, CDM, CM, CAM, RM, LW, ST, RW`. |
| 2 | G-90-3d vocabulary | PASS | No wing-back code in any header or pitch dot, on `/stats` or `/roster`. `LW`/`RW` present. `PITCH` map puts them at `[16,24]`/`[84,24]` — wide and high, behind `ST [50,14]`, far from `LB`/`RB` at `y=75`. |
| 3 | G-90-3b bubble colours | PASS | All 14 dots render a readable code. GK `rgb(202,138,4)` yellow; LB/LCB/CB/RCB/RB `rgb(37,99,235)` blue; LM/CDM/CM/CAM/RM **and LW/RW** `rgb(22,163,74)` green; ST `rgb(220,38,38)` red. Cross-checked against `/roster`, where `LW`/`RW` badges carry the same green group hue as `CDM`. |
| 4 | G-90-3c minutes colour | PASS | Minutes span computes to a colour **identical** to the percentage above it (`same: true` on every sampled cell); the span carries no muted class. Zero cells read `0%` — 120 of them at 360px — and no em dash appears anywhere in the table. |
| 5 | Layout / overflow | PASS | Body does not scroll horizontally at either width (`documentElement.scrollWidth == clientWidth`). Exactly **one** horizontal scroller in the ancestor chain: the matrix's own `overflow-x-auto px-3` container (scrollWidth 677 vs clientWidth 356/326). All four view/value controls share one line. |
| 6 | Keyboard path (WR-02) | PASS | Card is `role="button"`, `tabIndex=0`, focusable. Enter opens the per-match dialog; Space opens it with `defaultPrevented=true` and `scrollY` unchanged; a non-activating key (`a`) opens nothing. Verified from a clean reload, not a carried-over dialog. |
| — | Top Performers regression | PASS | Renders as stat cards — "Top Scorer 3 goals / NB Nico Brandt", "Top Assister 3 assists / JQ Jasper Quinn" — each tie row with its own avatar in a distinct palette colour (`bg-violet-500`, `bg-rose-500`) produced by the single shared `avatarColorClass` helper (WR-01 confirmed in the live DOM). |

**Privacy gate (D-04/D-11): PASS.** Every name seen was fabricated Riverbend FC data — Nico Brandt,
Otto Lindqvist, Adrian Vale, Caspian Reeve, Elias Thorn, Felix Amory, Jasper Quinn, Milo Hartley,
Owen Marsh, Rowan Pike, Silas Orwin, Theo Blackwood. **No screenshot was taken or committed**, per
the plan's explicit instruction.

**One observation, not a defect.** At 390px and 360px the Matrix/Pitch and `%` / `% + min` controls
**wrap to their own line below** the "Actual Positions" heading rather than sitting beside it — the
container is `flex flex-wrap items-center justify-between`, so this is the intended responsive
behaviour at phone width and is pre-existing from plan 90-03, not introduced by this gap round. All
four controls do stay together on one line. Recorded so the next reader does not re-derive it.

**Cleanup performed** per the plan: both dev servers stopped and `dropdb futbold_demo` run
(confirmed gone; the real `futbold` dev database untouched). Recreate with `bash scripts/seed-demo.sh`.

**Requirements were still NOT auto-advanced.** STAT-12/13/14 remain `Gaps Found`. The evidence the
plan demanded now exists and is recorded above, but *acceptance* is the operator's call and belongs
to `/gsd-verify-work 90`, which owns `90-UAT.md`. See that handoff, not this file, for the decision.
