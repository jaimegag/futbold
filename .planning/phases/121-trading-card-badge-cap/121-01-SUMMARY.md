---
phase: 121-trading-card-badge-cap
plan: 01
subsystem: ui
tags: [react, vitest, trading-card, badges]

requires:
  - phase: 120
    provides: baseline PlayerTradingCard with uncapped position badges
provides:
  - selectCardBadges / CARD_BADGE_CAP pure helper (cap 6, minutes ranking, pitch-order tie-break and display, share-of-all-minutes pct)
  - PlayerTradingCard reads the capped list; tier code unchanged
  - real-browser proof that six 3-letter badges fit on one row at 357x476
affects: [PlayerDetailPage, CardsPage, public token view (all render PlayerTradingCard)]

status: complete
commits: 3
plan_head_before: 367af47ae57235fa91c739d36bdde9e4863742e2
plan_head_after: 1fc497af116e2d9794b0fab66d80d7a5735497b9

actuals:
  tokens: 3844
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns: [pure selection helper extracted from a component for unit-testability, mutation red-check of regression tests]

key-files:
  created:
    - frontend/src/features/player-detail/cardBadges.ts
    - frontend/src/features/player-detail/cardBadges.test.ts
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "Tiers are computed after the cap: the unchanged byPct/primaryPos/secondarySet code now reads the capped list (A-02)"
  - "No D-06 spacing tightening was needed: the real-browser proof passed with the original padding and gap"
  - "pct stays the share of ALL minutes (D-04), so a 7+ position card's six values sum below 100 (worst case: 92)"

requirements-completed: [CARD-25, CARD-26]

duration: 8min
completed: 2026-10-15
---

# Phase 121 Plan 01: Trading Card Badge Cap Summary

**PlayerTradingCard now shows at most 6 position badges (most raw minutes, GK→ST display order, pitch-order tie-break, no "+N", pct as share of all minutes), via a new pure `selectCardBadges` helper; six 3-letter badges fit on one row in a real browser with the original spacing.**

## Performance

- **Duration:** ~8 min
- **Tasks:** 3 of 3
- **Commits:** 3 task commits (plus the docs commit for this SUMMARY)

## Accomplishments

- `selectCardBadges` ranks by raw minutes (ties to the earlier `POSITIONS` index; unknown code keeps the 999 sentinel), keeps `CARD_BADGE_CAP = 6`, preserves API order before re-sorting the kept entries into pitch order, so a breakdown of 6 or fewer is identical to the pre-phase behaviour.
- `PlayerTradingCard.tsx`: the inline map/total/sort is one `selectCardBadges(...)` call; the `@/types/player` import is gone; the tier code and all markup/fonts are untouched; only the badge-row comment changed.
- Browser proof (D-09) plus a control run proving the measurement can see a wrap.
- Local `sketch-findings-futbold` skill corrected from "cap at 4" to the cap-6 rule (D-08).

## Task Commits

1. **Task 1 (tracer), RED:** `299106e4` test(121-01): add failing test for 6-badge cap on 8-position card
2. **Task 1 (tracer), GREEN:** `6a28b37f` feat(121-01): cap trading card badges at 6 via selectCardBadges
3. **Task 3:** `1fc497af` test(121-01): pin badge selection tie-break, raw-minutes ranking, all-minutes pct and tiers
4. **Task 2:** no tracked-file change (D-06 did not fire; harness was scratch and deleted; skill edits are local and gitignored), so no commit.

## TDD Evidence

**RED (Task 1)** - test `renders exactly 6 badges for an 8-position player ...` in `PlayerTradingCard.test.tsx`, run with `npm run test -- src/features/player-detail/PlayerTradingCard.test.tsx`. Failed on the planned assertion (not a compile/fixture error), 1 failed | 26 passed:

```
AssertionError: expected [ 'GK 3% of minutes', …(7) ] to deeply equal [ 'LCB 9% of minutes', …(5) ]
+   "GK 3% of minutes",
+   "LB 5% of minutes",
    "LCB 9% of minutes", "RCB 6% of minutes", "CDM 12% of minutes", "LCM 20% of minutes", "CAM 30% of minutes", ...
```

Semantic assessment: the target test executed, 8 labels were rendered (GK and LB present), failing for the intended reason (no cap). The formal `gsd_run check tdd-red-evidence` classifier was not run; the plan asks for the failing assertion to be quoted, which is done above.
**GREEN:** `6a28b37f`; tracer run `Test Files 1 passed (1) / Tests 27 passed (27)`, TRACER_OK and WIRING_OK. Tracer feedback gate (interactive, `end-of-phase`, automated-only verify): re-ran verify end-to-end, passed, expanded.
**REFACTOR:** none needed.

## Browser Proof (Task 2, D-05/D-09)

Harness rendered the real `PlayerTradingCard` (seeded query cache, no backend) at 357x476 in headless Chrome, worst case (WORST_CASE, primary CAM) beside a 2-position baseline.

Real cap (6), PROOF_OK (run twice, identical):

```
{"cap":6,"worst":{"badges":6,"rowTops":1,"statsTop":356,"glsLabelBottom":450,"shellHeight":476,"rowWidth":305,"headroomPx":5,"codeFont":"ui-sans-serif, system-ui, sans-serif, ..."},"baseline":{"badges":2,"rowTops":1,"statsTop":356,"glsLabelBottom":450,"shellHeight":476,"rowWidth":305,"headroomPx":221.3,"codeFont":"ui-sans-serif, system-ui, sans-serif, ..."}}
```

Control (cap lifted to 16, then restored; `git diff --quiet` on `cardBadges.ts` exited 0):

```
{"cap":16,"worst":{"badges":8,"rowTops":2,"statsTop":381.1,"glsLabelBottom":475.1,"shellHeight":476,"rowWidth":305,"headroomPx":-61,...},"baseline":{"badges":2,"rowTops":1,"statsTop":356,"glsLabelBottom":450,...}}
```

The control wraps to 2 rows, the stats panel drops 25.1px (356 -> 381.1) and the GLS label bottom (475.1) passes the shell's inner bottom (472), i.e. clipped: the measurement detects the CARD-25 defect.

**Headroom is thin: 5px** of 305px row width (not the ~17px the plan estimated). It passed, so per D-06 no spacing was changed (D-06 did not fire; no `fix(121-01)` commit; padding `5px 9px` / `4px 7px` and `gap-1` unchanged). Measured on macOS `ui-sans-serif, system-ui` (resolved to the platform UI font). See A-04 below.

## Red-checks (Task 3, D-10)

Each mutation applied to a backup-restored file, never committed; each restored and confirmed with `git diff --quiet`.

| Mutation | Failing tests |
|---|---|
| m1 drop pitch tie-break from ranking | `gives a 6th-place minutes tie ...`, `keeps the 999 sentinel for an unknown code ...` |
| m2 rank by pct instead of minutes | `ranks by raw minutes, not the rounded percentage` |
| m3 pct over kept entries only | `keeps the 6 positions with the most minutes ...`, `gives a 6th-place minutes tie ...`, `keeps each percentage as a share of all minutes ...`, render `renders exactly 6 badges for an 8-position player ...` |
| m4 `CARD_BADGE_CAP` = 5 | 10 tests incl. `returns every position unchanged for 6 or fewer (CARD-26)` and render `renders a 6-position player exactly as before ...` (plus the cap-constant test) |
| m5 tier slice 4 -> 3 | render `keeps top-4 tier styling on the shown badges ... (D-03)` and `renders a 6-position player exactly as before ...` |

The empty/single/zero test and the UNKNOWN_SMALL half pin unchanged behaviour and are not mutation-checked (per plan).

## Verification

Final gate on the finished tree (harness gone, mutations restored), `cd frontend`:

- `npm run lint` exit 0
- `npm run test` exit 0: `Test Files 48 passed (48)`, `Tests 627 passed (627)` (no parallel flake seen, no serial re-run needed)
- `npm run build` exit 0
- STYLE_OK (fontSize multiset identical to base `840f6aa`, row keeps `flex-wrap`, cap 6) and SCOPE_OK (only the four frontend files changed since base; `frontend/local/card-proof` gone; `git ls-files -- .claude` empty).

## Deviations from Plan

None - plan executed as written. D-06's fallback did not fire.

Minor execution notes: the plan's TRACER/EXPANSION greps need `NO_COLOR=1` (vitest colour codes otherwise defeat the `Test Files +1 passed` regex); the plan's verify commands were otherwise used as written. The npm-launched vite recorded PID was the `npm` wrapper, so the child `node ... vite` PID (45398) was stopped as well; nothing was listening on :5173 before or after.

## Assumptions (A-01 to A-04) outcomes

- **A-01:** held. For 6 or fewer entries the same positions, pct values, order and tiers render (SIX fixture test, red under m4/m5).
- **A-02:** held as designed (tiers read the capped list); the rounding-tie divergence is accepted and has no test, as planned.
- **A-03:** no duplicate-entry handling added.
- **A-04 (residual):** the proof used macOS system-ui; measured headroom is **5px** at `rowWidth` 305. A platform with wider glyph metrics could wrap the worst case; `flex-wrap` is the safety net and the escape hatch is to tighten badge horizontal padding / row gap (never the cap or fonts). Worth a glance on Android/Windows or a different browser during UAT.

## Local-only edit (D-08)

`.claude/skills/sketch-findings-futbold/SKILL.md` (index row now "Badge cap 6 (most minutes, pitch order, no +N)") and `references/implementation-constraints.md` (cap-6 section, CSS comment, code sample, "What to Avoid" bullet, card-height line) were **edited locally**. `.claude/` is gitignored; nothing under it was `git add`ed. `trading-card-design.md` was not touched (no D-06 padding change). SKILL_OK printed.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input, or trust-boundary surface; the cap only hides entries already rendered.

## UAT view paths (for /gsd-verify-work)

At the card's fixed 357x476:
- Player detail, a player with 7+ positions: `http://localhost:5173/players/{id}`
- Cards grid: `http://localhost:5173/cards` (tab/card for the same player)
- Check: at most 6 badges, pitch order left to right, no "+N", one row, GLS/AST/GP labels at the same height as on a 2-position card.

## Self-Check: PASSED

- FOUND: frontend/src/features/player-detail/cardBadges.ts, cardBadges.test.ts
- FOUND commits 299106e4, 6a28b37f, 1fc497af (ancestors of HEAD)
- frontend/local/card-proof absent; `.claude` untracked
