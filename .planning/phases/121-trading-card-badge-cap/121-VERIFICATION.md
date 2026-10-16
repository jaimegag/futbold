---
phase: 121-trading-card-badge-cap
verified: 2026-10-15T17:19:54Z
status: passed
score: 11/12 must-haves verified
covered_files:
  - .planning/phases/121-trading-card-badge-cap/121-01-PLAN.md
  - .planning/phases/121-trading-card-badge-cap/121-01-SUMMARY.md
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/cardBadges.test.ts
  - frontend/src/features/player-detail/cardBadges.ts
covered_digest: "v3:sha256:007b6162de6a4133dffdf53db2ced1c0c6ce61ac161e679a41cc87289fab8c2f"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: http://localhost:5173/players/{id} (manager login; Card view toggle), desktop viewport, card at its fixed 357x476. Open a player who has played 7 or more positions (if none exists in dev data, record one more position for a player via a match's position minutes). Then open a player with 1-2 positions the same way."
    expected: "The 7+ position card shows exactly 6 badges on ONE row, left to right in GK->ST pitch order, no '+N'. The frosted stats panel and its GLS/AST/GP labels sit at the same height as on the 1-2 position card, and no label is clipped at the card's bottom edge."
    why_human: "jsdom has no layout engine (CLAUDE.md UI Components). The executor's headless-Chrome proof (statsTop 356 vs 356, rowTops 1) is SUMMARY narration only; its harness was deleted and cannot be re-run by the verifier without starting a server."
  - test: "WHERE: http://localhost:5173/cards (manager login), All-time tab, desktop viewport, find the same 7+ position player's card in the grid."
    expected: "Same as above: 6 badges, one row, bottom labels aligned with neighbouring cards in the grid row."
    why_human: "Grid rendering through CardsPage is a separate surface of the same component; layout is browser-only."
  - test: "WHERE: the same 7+ position player's public link http://localhost:5173/players/{id}?token={token} (manager 'Get Link'), opened on a Windows (Segoe UI) or Android (Roboto) browser, or another non-macOS machine. Ideally a player whose six most-played positions are all 3-letter codes (e.g. LCB/RCB/CDM/LCM/CAM/RCM)."
    expected: "The six badges still fit on one row. If they wrap, the stats panel drops ~25px and GLS is clipped: that is review WR-01 / residual A-04 materialising, and D-06's lever (trim badge horizontal padding 1px or the row gap) applies."
    why_human: "Measured headroom on macOS system-ui was only 5px of 305px (WR-01). Font metrics on other platforms cannot be checked from this box."
---

# Phase 121: Trading Card Badge Cap Verification Report

**Phase Goal:** A player's trading card keeps its position badges on a single row however many positions the player has played, so the card's bottom labels sit in the same place on every card.
**Verified:** 2026-10-15T17:19:54Z
**Status:** passed
**Re-verification:** Yes, scoped (2026-10-16). The three human items below were closed by **121-UAT.md** (3/3 passed, test 3 on 2026-10-16), which is why the frontmatter reads `passed`; this header still said `human_needed` and is corrected here. The report then went stale because `a20758f2` (review IN-01) changed the two covered source files. `git show a20758f2 -- frontend` is comment-only: the `selectCardBadges` docstring now states the A-02 rounding caveat, and the badge-row JSX comment names `CARD_BADGE_CAP` instead of `6`. No code token changed. On `a20758f2`: `npm run lint` clean, `npm run build` green, `vitest run --no-file-parallelism` 48 files / 627 tests passed. All truths carry forward unchanged; the review dispositions are in `121-REVIEW-DISPOSITION.md` (0 open).

## Goal Achievement

The code half of the goal is achieved and independently re-checked: the card can no longer render more than 6 badges, selection/order/tie-break/% are correct and pinned by tests, and nothing else about the badges changed. The layout half ("single row, labels in the same place") is browser-only. The only evidence is the executor's headless-Chrome measurement quoted in the SUMMARY, with a 5px margin on one platform. That needs a human eye before close.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / CARD-25: >6 positions shows exactly 6, the top 6 by minutes, in GK->ST order, no "+N" | ✓ VERIFIED | `cardBadges.ts` ranks by `b.minutes - a.minutes`, slices `CARD_BADGE_CAP` (6), then sorts kept entries by `pitchIndex`. Render test `renders exactly 6 badges for an 8-position player...` asserts the exact 6 labels in DOM order, GK/LB absent, no `/^\+\d/` text. Passes (37/37 in the two phase files, run by verifier) |
| 2 | SC2: a 6th-place minutes tie goes to the earlier pitch position; ranking uses raw minutes, not rounded pct | ✓ VERIFIED | Comparator `b.minutes - a.minutes \|\| pitchIndex(a) - pitchIndex(b)`. Tests `gives a 6th-place minutes tie...` (LB beats RCB with RCB first in API order) and `ranks by raw minutes...` (RCB 62 beats LB 58, both 6%) pass. SUMMARY records m1/m2 reds; the review independently traced the same mutations |
| 3 | SC3: in a real browser at 357x476, six badges sit on one row and the bottom labels match a few-position card | ? UNCERTAIN | Not observable by grep or jsdom. SUMMARY quotes a headless-Chrome proof (worst statsTop 356 = baseline 356, rowTops 1, headroomPx 5) plus a control at cap 16 that wrapped (rowTops 2, statsTop 381.1). The harness was deleted per plan, so the verifier could not re-run it. Routed to human verification, with WR-01 (5px headroom, macOS only) |
| 4 | SC4 / CARD-26: top-4 tier code unchanged and reads the capped list; a <=6-position player sees exactly today's badges | ✓ VERIFIED | `byPct`/`primaryPos`/`secondarySet` lines are byte-identical to base `840f6aa0` (L242-248 then, L232-238 now). The <=6 path preserves API order before the pitch sort, so it matches the old sort. Tests `returns every position unchanged for 6 or fewer (CARD-26)`, `keeps top-4 tier styling...(D-03)`, `renders a 6-position player exactly as before...` pass |
| 5 | SC5: `npm run lint && npm run test && npm run build` passes | ✓ VERIFIED | Re-run by the verifier on HEAD `fadbae33`: lint exit 0; `vitest run --no-file-parallelism` 48 files / 627 tests passed; build exit 0 |
| 6 | D-04: % is the share of ALL minutes (worst case sums to 92, CAM 30 not 33), matching PositionBars | ✓ VERIFIED | pct expression `totalMinutes > 0 ? Math.round((pm.minutes / totalMinutes) * 100) : 0` over all entries, identical to `PositionBars.tsx` L19. Test asserts [9,6,12,20,30,15] summing to 92 |
| 7 | D-06: flex-wrap kept, 17/14/10px fonts and tier styles unchanged, cap 6, only padding/gap may change | ✓ VERIFIED | Row is still `flex gap-1 justify-center flex-wrap`. Padding `5px 9px`/`4px 7px` and fonts 17/14/10px are unchanged (the component diff touches only the import, the badge computation and one comment). D-06 did not fire. SUMMARY records 5px headroom |
| 8 | D-07: no UI-SPEC produced | ✓ VERIFIED | No `*-UI-SPEC.md` in the phase directory |
| 9 | D-08: the local sketch-findings skill states the cap-6 rule and that CARD-25 superseded sketch 005; `.claude/` untracked | ✓ VERIFIED | `SKILL.md:87` "Badge cap 6 (most minutes, pitch order, no +N)". `implementation-constraints.md` L7/L9/L16/L51/L116 carry the cap-6 rule, CARD-25, `selectCardBadges`, and the sketch-005 supersession. No cap-4 strings remain. `git ls-files -- .claude` is empty |
| 10 | D-10: vitest covers selection/order/tie-break/tiers/% only, no layout assertions; new tests seen red | ✓ VERIFIED | No `getBoundingClientRect/offset*/clientWidth/scrollWidth` in either test file. The tracer RED is quoted in SUMMARY (8 labels starting `GK 3% of minutes`) and the test commit `299106e4` precedes feat `6a28b37f`. m1-m5 reds are recorded in SUMMARY (not re-run by the verifier, since that would mean mutating repo files) |
| 11 | Edge: empty -> no badges (keeps "No match data yet"), single -> 100%, zero total -> 0% | ✓ VERIFIED | Helper test covers all three. The component still branches on `badges.length > 0` |
| 12 | Edge: unknown code uses the 999 sentinel, shows last, loses a minutes tie at the cut | ✓ VERIFIED | `pitchIndex` maps -1 to 999. The unknown-code test (UNKNOWN_AT_CUT, UNKNOWN_SMALL) passes |

**Score:** 11/12 truths verified (0 present, behavior-unverified; 1 uncertain, routed to human)

### Prohibitions (all `verification: test`)

| Prohibition | Disposition | Enforcement evidence |
|---|---|---|
| No "+N" / hidden-position marker | verified | Render test asserts `queryByText(/^\+\d/)` is null. No marker code in the component |
| No forcing one line, lowering the cap, or changing fonts/tier styles | verified | The `has a cap of 6` test pins the cap. The primary 17px is pinned by the `tiers()` helper. Diff observation confirms flex-wrap, fonts and tier styles unchanged. The 14/10px fonts have no durable test, only the one-shot STYLE_OK and this diff read (accepted per calibration rule 1) |
| No re-normalising % over the shown six | verified | D-04 helper test (sum 92) and the render test (CAM 30%) |
| No commit under `.claude/` | verified | `git ls-files -- .claude` is empty |
| No layout assertions in vitest | verified | grep over both test files finds no layout APIs |
| No change outside the four frontend files | verified | `git diff --name-only 840f6aa0 -- backend frontend` lists exactly the four files. `git status` is clean. `frontend/local/` is absent |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/player-detail/cardBadges.ts` | CARD_BADGE_CAP, CardBadge, selectCardBadges | ✓ VERIFIED | 49 lines, substantive, imported by `PlayerTradingCard.tsx` and its test |
| `frontend/src/features/player-detail/cardBadges.test.ts` | `describe('selectCardBadges'` with 7+ tests | ✓ VERIFIED | 8 tests (7 planned plus a cap-constant test), all pass |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | `const badges = selectCardBadges(cardStats?.positionBreakdown ?? []);` | ✓ VERIFIED | Present at L230. Tier code untouched |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` | `position badge cap (CARD-25, CARD-26)` describe block | ✓ VERIFIED | L916-1008, 3 render tests, all pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PlayerTradingCard badge computation | selectCardBadges | one call | WIRED | L230. The `./cardBadges` import is present and the old inline map/sort is removed |
| byPct tier assignment | capped `badges` | unchanged `byPct` line | WIRED | L232 reads `badges` |
| ranking + display order | POSITIONS | `pitchIndex` -> `POSITIONS.indexOf` | WIRED | Used by both the tie-break and the display sort |
| PlayerDetailPage (manager + token) and CardsPage | PlayerTradingCard | shared component, no prop change | WIRED | `PlayerDetailPage.tsx:296` (manager), `:344` (token view, `token={token}`), `CardsPage.tsx:153`. All three get the cap by construction |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| PlayerTradingCard badge row | `badges` | `cardStats.positionBreakdown` from the existing card-stats query (unchanged by this phase) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Helper and render tests | `NO_COLOR=1 npx vitest run src/features/player-detail/cardBadges.test.ts src/features/player-detail/PlayerTradingCard.test.tsx` | 2 files / 37 tests passed | ✓ PASS |
| Lint | `npm run lint` | exit 0 | ✓ PASS |
| Full suite | `npx vitest run --no-file-parallelism` | 48 files / 627 tests passed | ✓ PASS |
| Type-check + build | `npm run build` | exit 0 | ✓ PASS |
| One-row layout in a browser | none (harness deleted; no server started by the verifier) | — | ? SKIP -> human |

### Probe Execution

Not applicable: the phase declares no `scripts/*/tests/probe-*.sh` probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CARD-25 | 121-01 | At most 6 badges (top 6 by minutes, GK->ST, pitch-order tie-break, no +N) so the row stays on one line and labels do not shift | ✓ SATISFIED (code) / ? NEEDS HUMAN (layout) | Truths 1, 2, 6 and 12 are verified. The "stay on one row" outcome is truth 3, routed to human |
| CARD-26 | 121-01 | Top-4 tier colouring unchanged; <=6 positions see exactly today's badges | ✓ SATISFIED | Truth 4 |

No orphaned requirements: REQUIREMENTS.md maps only CARD-25 and CARD-26 to Phase 121, and both are claimed by 121-01.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `cardBadges.ts` | 31-32 | Docstring states "the top 4 by share are always inside the top 6 by minutes", which is false under rounded-pct ties (review IN-01) | ℹ️ Info | A misleading comment only. Behaviour is the intended A-02 choice. It is a cheap prose fix under calibration rule 2 |
| `PlayerTradingCard.tsx` | 425 | The JSX comment hardcodes "6" next to the constant (IN-01) | ℹ️ Info | Comment drift risk only |
| both test files | — | The WORST_CASE fixture is duplicated (IN-03) | ℹ️ Info | Planned. Optional cleanup |
| `PlayerTradingCard.tsx` | 437-440 | Badge padding leaves 5px headroom on macOS (WR-01) | ⚠️ Warning | Could wrap on another platform's font. Covered by human item 3 |

There are no debt markers (TBD/FIXME/XXX/TODO) in the phase files, and no stubs.

### Human Verification Required

#### 1. Worst-case card stays on one row (player detail)

**WHERE:** `http://localhost:5173/players/{id}` (manager login, Card view), desktop viewport, card at fixed 357x476.
**Test:** Open a player with 7+ positions, then a player with 1-2 positions.
**Expected:** Exactly 6 badges on one row in GK->ST order, no "+N". The stats panel and the GLS/AST/GP labels sit at the same height as on the 1-2 position card, and nothing is clipped.
**Why human:** jsdom cannot observe layout. The executor's browser proof is not reproducible by the verifier (harness deleted, no server started).

#### 2. Same check in the cards grid

**WHERE:** `http://localhost:5173/cards`, All-time tab, desktop viewport.
**Test:** Find the same 7+ position player's card.
**Expected:** 6 badges on one row, with bottom labels aligned with the neighbouring cards.
**Why human:** A separate render surface, and layout is browser-only.

#### 3. Cross-platform headroom (WR-01 / A-04)

**WHERE:** the public link `http://localhost:5173/players/{id}?token={token}` on a Windows or Android browser (or any non-macOS machine), card at 357x476.
**Test:** View a 7+ position player, ideally one whose six most-played positions are all 3-letter codes.
**Expected:** Still one row. If it wraps, that is WR-01 materialising, and the D-06 lever (trim badge horizontal padding by 1px and re-measure) applies.
**Why human:** Only 5px of headroom was measured, on macOS system-ui only.

### Gaps Summary

There are no blocking gaps. Every code-level must-have is verified against the tree, and the frontend gate is green on a fresh verifier run. The only open item is the one the phase goal exists for: the single-row, fixed-label layout. It can be confirmed only in a real browser, and the sole existing evidence is the executor's own (now-deleted) headless measurement, with a thin 5px margin on macOS. Review findings WR-01 and IN-01..IN-03 are still at disposition `open` in `121-REVIEW-DISPOSITION.md`. IN-01 is a cheap prose fix that CLAUDE.md rule 2 says to fix rather than carry.

---

_Verified: 2026-10-15T17:19:54Z_
_Verifier: Claude (gsd-verifier)_
