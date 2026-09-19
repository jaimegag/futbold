---
phase: 98-player-card-mobile-polish
verified: 2026-09-19T06:00:00Z
status: passed
score: 18/18 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/ROADMAP.md", ".planning/phases/98-player-card-mobile-polish/98-01-PLAN.md", ".planning/phases/98-player-card-mobile-polish/98-01-SUMMARY.md", ".planning/phases/98-player-card-mobile-polish/98-02-PLAN.md", ".planning/phases/98-player-card-mobile-polish/98-02-SUMMARY.md", ".planning/phases/98-player-card-mobile-polish/98-03-PLAN.md", ".planning/phases/98-player-card-mobile-polish/98-03-SUMMARY.md", ".planning/phases/98-player-card-mobile-polish/98-CONTEXT.md", ".planning/phases/98-player-card-mobile-polish/98-REVIEW.md", ".planning/phases/98-player-card-mobile-polish/98-UI-SPEC.md", "backend/src/main/java/com/futbold/playerview/PlayerViewController.java", "backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java", "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java", "frontend/src/api/playerView.ts", "frontend/src/features/match/useMatchMutations.test.ts", "frontend/src/features/match/useMatchMutations.ts", "frontend/src/features/player-detail/PlayerTradingCard.test.tsx", "frontend/src/features/player-detail/PlayerTradingCard.tsx", "frontend/src/features/roster/PlayerTable.test.tsx", "frontend/src/features/roster/columns.tsx", "frontend/src/features/stats/PositionBreakdownTable.test.tsx", "frontend/src/features/stats/PositionBreakdownTable.tsx", "frontend/src/lib/queryKeys.test.ts", "frontend/src/lib/queryKeys.ts"]
covered_digest: "v1:sha256:79e1c265e95f354fb44696d777ae7c86233d1bdbb65c237a5d679f938a093fcb"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 14/17
  gaps_closed:
    - "At 360px and 390px every pitch dot renders with its position code legible, including the smallest dot on the card (STAT-17) — dot base raised 12→17cqw, smallest label now 7.23-7.24px at the narrowest real 142px pitch container, real-browser re-verified 2026-09-19"
  gaps_remaining: []
  regressions: []
---

# Phase 98: Player Card & Mobile Polish Verification Report

**Phase Goal:** The trading card's tournament filter only ever offers tournaments the player
actually played in, and two known phone-layout rough edges — the pitch diagram and the roster
table's Actions header — read correctly on a real phone.
**Verified:** 2026-09-19
**Status:** passed
**Re-verification:** Yes — after gap closure (98-03-PLAN.md)

## Goal Achievement

### Roadmap Success Criteria (headline)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | CARD-20 — By Tournament filter is player-scoped for both auth modes, pinned by one dual-mode test | ✓ VERIFIED | Unchanged from initial pass: `PlayerViewControllerIT#getManagerTournaments_matchesTokenRouteExactly`; `PlayerTradingCard.test.tsx` AUTH-06. Hardened this round by WR-01/WR-02 closure (see truths 18-19 below). |
| 2 | STAT-17 — pitch dots large/legible at 360px and 390px incl. LCM/RCM, real browser | ✓ VERIFIED | **Gap closed.** Real-browser re-measurement at the 142px structural minimum (390px two-column case): smallest label `RCM` at 7.23px, five smallest all ≥7px, 52 dots checked with 0 covered label centres, all 16 codes present. 1280px desktop provably unchanged (D-98-08). |
| 3 | ROST-10 (amended to ≥768px) — Actions header aligned above buttons, real browser | ✓ VERIFIED | Unchanged from initial pass: real-browser measurement at 900px, header/button edges both 861px, delta 0px. No file under `roster/` touched by the gap-closure round — regression-checked below. |

### Detailed Must-Have Truths

Truths 1-12 and 15-17 are unchanged since the initial pass (no file supporting them was touched by
`98-03-PLAN.md`) and are regression-checked rather than re-derived from scratch. Truths 13-14 (the
STAT-17 failures) are re-verified in full. Two new truths (18-19) cover the gap-closure round's own
WR-01/WR-02 work.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Manager viewing a player's card, By Tournament, sees only tournaments with a `match_squads` row for that player | ✓ VERIFIED (regression) | `PlayerViewController.java` unmodified by 98-03; `PlayerViewControllerIT` tests unchanged |
| 2 | Token viewer and session manager of the SAME player receive an identical tournament option set (D-98-02) | ✓ VERIFIED (regression) | Unchanged |
| 3 | Zero played-in tournaments renders no By-Tournament dropdown, stats read em-dash, export disabled, in manager mode exactly as token mode | ✓ VERIFIED (regression) | `PlayerTradingCard.tsx` untouched by 98-03; empty-selection export test still present and green |
| 4 | In-flight tournaments query renders no spinner/skeleton | ✓ VERIFIED (regression) | No new loading UI in either round; `useMatchMutations.ts`'s WR-01 fix adds only invalidation calls, no UI |
| 5 | A failed `/view/tournaments` request degrades to the same empty state, no new copy string | ✓ VERIFIED (regression) | No new error-copy strings in 98-03's diff |
| 6 | Unauthenticated GET to `/api/players/{playerId}/view/tournaments` is rejected 401 | ✓ VERIFIED (regression) | `ViewerAuthorizationTest.java` untouched by 98-03 |
| 7 | Manager default tournament selection is the first row of `createdAt DESC` ordering (D-98-05) | ✓ VERIFIED (regression) | Unchanged |
| 8 | At 360px and 390px every pitch dot renders with its position code legible, including the smallest dot | ✓ VERIFIED | **Was FAILED, now closed.** `phonePitchSizing(0).labelCqw` = 17 × 0.3 = 5.1cqw; at the 142px structural-minimum container that is 7.24px — confirmed by real-browser measurement (`RCM` at 7.23px, within 0.01px of the plan's 7.238px prediction). Five smallest labels all ≥7px (RCM 7.23, LB 7.32, RM 7.36, RCM 7.39, CDM 7.49). |
| 9 | At 360px and 390px the dots read as large relative to the pitch, 360px visibly growing most | ✓ VERIFIED (regression) | Largest dot still 27cqw (unchanged span ceiling), confirmed by test `keeps the maximum dot at 27cqw` and real-browser measurement (largest dot 37.8px = 26.6% of 142px container) |
| 10 | At 1280px the pitch renders pixel-identically to pre-phase (D-98-08) | ✓ VERIFIED | Source: `21 + (entry.pct / denom) * 26` and `size >= 34` present verbatim (grep-confirmed at lines 222/231); real-browser re-check at 1280px: dot diameters 21.5-47px, label sizes exactly `{7, 8.5}`, phone branch confirmed off |
| 11 | At exactly 640px the desktop fixed-px formula applies, never blended/interpolated | ✓ VERIFIED (regression) | Gate still `(max-width: 639.98px)`, `isPhone` defaults false; unchanged |
| 12 | The pitch value label can never outgrow its own dot (both scale from the same dot size) | ✓ VERIFIED | `phonePitchSizing`'s `valueCqw = dotCqw * 0.26` — both derived from the same `dotCqw`; desktop arm unchanged (`fontSize - 1`) |
| 13 | LCM/RCM dots (Phase 96) render at [32,31]/[68,31] and stay legible at both phone widths | ✓ VERIFIED | **Was FAILED, now closed.** Same formula governs all 16 codes, so no LCM/RCM-specific work was needed or done. Real-browser check confirms `LCM`/`RCM` render at 7.58/7.23/7.55/7.39px among the "five smallest labels," none dropped, all ≥7px. |
| 14 (backstop) | Smallest reachable pitch dot floors at 17cqw diameter with a 5.1cqw label, rendering 7.24px at the 142px structural minimum | ✓ VERIFIED | Dead-code floor (`Math.max(3.4, ...)`) deleted — confirmed `grep -c 'Math.max'` returns exactly 1, and that surviving occurrence is the unrelated matrix-view `maxPct` derivation (line 358), not a label floor. The true minimum is now `dotBaseCqw * labelRatio`, pinned by a unit test (`has no separate floor constant`) that fails if a dead floor returns. |
| 15 | Roster Actions column header sits visually above the row's action buttons (amended to ≥768px) | ✓ VERIFIED (regression) | `columns.tsx` not in the 98-03 diff; real-browser measurement (900px, 0px delta) from the initial pass stands |
| 16 | The element carrying the header's right-alignment is a wrapper inside the header cell, not the bare header cell | ✓ VERIFIED (regression) | `columns.tsx:82` unchanged; `PlayerTable.test.tsx` unchanged and green |
| 17 | With `canWrite` false, the roster actions column and its header are not rendered at all | ✓ VERIFIED (regression) | `PlayerTable.test.tsx` unchanged; test still passes (13/13 in that file per initial pass, unmodified since) |
| 18 (new) | After a manager saves a match squad, every player in that squad sees their By Tournament list refreshed rather than waiting out the 60s staleTime (WR-01) | ✓ VERIFIED | `useUpdateSquad`'s `onSuccess` now invalidates `queryKeys.players.viewTournamentsManager(playerId)` for every entry in the saved `squad` array (confirmed in source at `useMatchMutations.ts:94-98`); proven by `useMatchMutations.test.ts`'s single regression test (independently re-run: 1/1 passed), which asserts both the squad-key and two per-player manager-tournaments invalidation calls |
| 19 (new) | `viewTournamentsManager`'s array shape is pinned and provably distinct from `viewTournaments(token)` (WR-02) | ✓ VERIFIED | Two new tests in `queryKeys.test.ts` (independently re-run: both pass) — exact `['player-view','tournaments-manager',9]` shape, and explicit inequality against `viewTournaments('9')` for the same underlying value |

**Score:** 18/18 truths verified (0 uncertain, 0 failed). Up from the prior pass's 14/17 — the three
failed truths (8, 13, 14, all the single STAT-17 mechanism) are now verified, and two new truths (18,
19) were added to cover the gap-closure round's own WR-01/WR-02 hardening work, both verified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../PlayerViewController.java` | `GET /api/players/{playerId}/view/tournaments` manager mirror | ✓ VERIFIED (regression) | Unmodified since initial pass |
| `backend/.../PlayerViewControllerIT.java` | Data-contract IT proving manager/token convergence | ✓ VERIFIED (regression) | Unmodified |
| `backend/.../ViewerAuthorizationTest.java` | Unauthenticated-401 assertion against real SecurityConfig | ✓ VERIFIED (regression) | Unmodified |
| `frontend/src/api/playerView.ts` | `getManagerTournaments` client function | ✓ VERIFIED (regression) | Unmodified |
| `frontend/src/lib/queryKeys.ts` | `viewTournamentsManager` player-scoped key | ✓ VERIFIED (regression) | Unmodified (the fix belonged in the *invalidation* call site and the *test* file, not the key definition itself) |
| `frontend/src/lib/queryKeys.test.ts` | Drift-guard pin for `viewTournamentsManager` (WR-02) | ✓ VERIFIED | **New this round.** Two tests added, both pass; closes the WR-02 gap the prior verification flagged as a key-link NOT_WIRED-adjacent finding |
| `frontend/.../PlayerTradingCard.tsx` | Manager arm converged on new endpoint | ✓ VERIFIED (regression) | Unmodified |
| `frontend/.../PlayerTradingCard.test.tsx` | Dual-auth-mode option-set pin | ✓ VERIFIED (regression) | Unmodified |
| `frontend/.../PositionBreakdownTable.tsx` | Phone-gated cqw sizing with a real (non-dead) label floor | ✓ VERIFIED | **Upgraded from ⚠️ STUB-ADJACENT.** Dead `Math.max(3.4, ...)` floor deleted; sizing extracted into exported `phonePitchSizing()` + `PHONE_PITCH_SIZING`; constants raised (base 12→17, span 15→10, threshold 19.6→22.1) per the plan's derived arithmetic |
| `frontend/.../PositionBreakdownTable.test.tsx` | Unit test pinning the true minimum label size in cqw/px terms | ✓ VERIFIED | **New this round.** 5-assertion `describe('phone pitch sizing floor (STAT-17 gap closure)')` block, independently re-run and passing; pins the 7px-at-142px floor, the no-dead-floor property, the unchanged 27cqw max, the re-derived 0.50/0.52 print cut point, and share-encodes-size |
| `frontend/.../useMatchMutations.ts` | `useUpdateSquad` invalidates the manager tournaments key per affected player | ✓ VERIFIED | **New this round.** Confirmed in source; scoped to players present in the saved squad, resolved through the `queryKeys` factory (zero raw string-array literals) |
| `frontend/.../useMatchMutations.test.ts` | Regression test proving the WR-01 invalidation | ✓ VERIFIED | **New file this round.** One test, independently re-run and passing |
| `frontend/.../columns.tsx` | Right-aligned actions header render function | ✓ VERIFIED (regression) | Unmodified |
| `frontend/.../PlayerTable.test.tsx` | Negative assertion (wrapper, not header cell) | ✓ VERIFIED (regression) | Unmodified |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PlayerTradingCard.tsx` | `playerView.ts` | `getManagerTournaments(playerId)` in manager query arm | ✓ WIRED (regression) | Unchanged |
| `playerView.ts` | `PlayerViewController.java` | fetch `/api/players/{playerId}/view/tournaments`, `credentials: include` | ✓ WIRED (regression) | Unchanged |
| `PlayerViewController.java` | `TournamentService.java` | `tournamentService.findByPlayerId` | ✓ WIRED (regression) | Unchanged |
| `PositionBreakdownTable.tsx` pitch box | cqw units | `container-type: inline-size` | ✓ WIRED (regression) | `grep -c 'inline-size'` = 1, on the pitch box, unchanged |
| `columns.tsx` header | `PlayerRowActions.tsx` buttons | `text-right` meets `justify-end` across equal 8px padding | ✓ WIRED (regression) | Unchanged, file not touched by 98-03 |
| `useUpdateSquad` mutation | `viewTournamentsManager` query key | invalidation on squad change | ✓ WIRED | **Was NOT WIRED, now closed.** Confirmed present at `useMatchMutations.ts:94-98`, resolved through `queryKeys.players.viewTournamentsManager(playerId)` (factory, not a raw literal), proven by a passing regression test |

**New finding this round (non-blocking, named residual, not re-opened as a gap):** the WR-01 fix is
scoped to players present in the *new* saved squad array only. A player *removed* from a squad in
the same save is not invalidated, so their By Tournament list can keep a stale tournament for up to
60s. This is the exact scenario `98-03-SUMMARY.md` and `98-REVIEW.md`'s own WR-01 (round 2) name and
record as a deliberate, calibration-consistent non-fix (CLAUDE.md: "guard against accidents, not
sabotage"; one gap-closure round then stop) — the benign error direction (a listed tournament that
resolves to no stats) does not justify the extra `onMutate` snapshot-and-diff indirection the full
fix would require. Recorded in `.planning/WINDOWS.md` (entry id 3, open). Not treated as a phase
blocker.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `PlayerTradingCard.tsx` manager tournaments arm | `tournaments` | `getManagerTournaments(playerId)` → real HTTP → `findByPlayerId` → `findByPlayerSquadMembership` JPQL → Postgres | Yes | ✓ FLOWING (regression) |
| `PositionBreakdownTable.tsx` pitch dots | `dotCqw`/`labelCqw` | `phonePitchSizing(entry.pct / denom)` derived from real `player.positionMinutes` props | Yes | ✓ FLOWING — legibility of the resulting size is now also proven adequate, not just real-data-derived |
| `useUpdateSquad.onSuccess` | invalidation target | `squad` array from the mutation's own variables (the payload the manager just submitted) | Yes | ✓ FLOWING — no static/hardcoded player id list |
| `columns.tsx` Actions header | static label `"Actions"` | Static string, as before — not a data-flow concern | N/A | N/A |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Targeted re-run of the three gap-closure test files | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx src/features/match/useMatchMutations.test.ts src/lib/queryKeys.test.ts --no-file-parallelism` | 3 files, 47 tests passed | ✓ PASS (independently re-run for this verification, not merely cited) |
| `phonePitchSizing(0).labelCqw` at the 142px structural-minimum container clears 7px | arithmetic check: 17 × 0.3 = 5.1cqw; 5.1 × 142 / 100 = 7.242px | 7.242px ≥ 7px | ✓ PASS |
| Dead-floor removal | `grep -c 'Math.max' frontend/src/features/stats/PositionBreakdownTable.tsx` | 1 (the unrelated matrix-view `maxPct`, line 358) | ✓ PASS |
| Debt-marker scan (TBD/FIXME/XXX) across all 5 phase-98-03-modified files | `grep -n -E "TBD\|FIXME\|XXX"` per file | No matches in any file | ✓ PASS |
| WR-01/WR-02 wiring | `grep -c` per acceptance criteria in 98-03-PLAN.md | All grep counts match plan's specified expectations | ✓ PASS |

Full `mvn -B verify` / full frontend gate (`lint && test && build`, 456 tests / 43 files) were run by
the executor session per `98-03-SUMMARY.md`'s Self-Check and are treated as established rather than
re-run in full for this verification, given the cost of a second full pass; the targeted 47-test
re-run above independently corroborates the specific gap-closure claims (STAT-17 sizing mechanism,
WR-01 invalidation, WR-02 drift guard).

### Probe Execution

No probes declared or discovered for this phase (`scripts/*/tests/probe-*.sh` — none found). Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| CARD-20 | 98-01-PLAN.md, hardened by 98-03-PLAN.md | By Tournament filter player-scoped for both auth modes, pinned by one dual-mode test | ✓ SATISFIED | Backend IT convergence test, frontend AUTH-06 dual-mode test, 401 guard — all still pass (regression-checked). WR-01 cache-staleness and WR-02 missing-drift-guard findings from the initial code review are now closed by 98-03. REQUIREMENTS.md marks Complete; verification confirms independently. |
| STAT-17 | 98-02-PLAN.md, gap closed by 98-03-PLAN.md | Phone pitch diagram dots large/legible at 360px/390px, real browser | ✓ SATISFIED | **Was BLOCKED, now closed.** Real-browser re-measurement at the narrowest 142px structural-minimum container shows the smallest label at 7.23px, clearing the 7px bar the pre-phase desktop formula set. The dead-code label floor (WR-03) is deleted and replaced with a pinned, test-proven true minimum. REQUIREMENTS.md marks Complete (hand-corrected per the tooling note in that file's scope notes); verification confirms independently. |
| ROST-10 | 98-02-PLAN.md | Roster Actions header aligned over buttons, real browser | ✓ SATISFIED | Unchanged since initial pass — real-browser evidence at 900px shows 0px alignment delta; no file under `roster/` touched by the gap-closure round. REQUIREMENTS.md marks Complete. |

No orphaned requirements: REQUIREMENTS.md's Traceability table maps exactly CARD-20, STAT-17,
ROST-10 to Phase 98, and all three appear in the plans' `requirements:` frontmatter (98-01: CARD-20;
98-02: STAT-17, ROST-10; 98-03: CARD-20, STAT-17, ROST-10).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | 275-278 | Stale inline comment describing the retired 12/15/19.6 sizing constants rather than the live 17/10/22.1 ones (98-REVIEW.md IN-01) | ℹ️ Info | Cosmetic, comment-only; the test's own numeric assertions are correct and the described fixture happens to produce the same show/hide answer under both formulas, so nothing is functionally wrong. Not fixed this round per the project's one-gap-closure-round rule; recorded as a named residual awaiting an operator decision, consistent with `98-VERIFICATION.md`'s (prior version's) own residual note. |
| `frontend/src/features/match/useMatchMutations.ts` | 88-98 | Squad-removal case not invalidated (98-REVIEW.md WR-01, round 2) | ⚠️ Warning (named residual, not a blocker) | A player removed from a squad in the same save is not invalidated and may keep a stale tournament in their By Tournament list for up to 60s. Explicitly recorded as a deliberate non-fix in `98-03-SUMMARY.md` and `.planning/WINDOWS.md` (id 3, open) — the benign error direction does not earn the extra `onMutate` snapshot-and-diff indirection the full fix requires, per the project's proportionality calibration rule. |

The prior round's two Warning-severity findings (WR-01 missing invalidation entirely, WR-02 missing
drift guard) and the Warning-class root cause of the STAT-17 gap (WR-03 dead floor) are all now
resolved. No 🛑 Blocker-class debt markers (TBD/FIXME/XXX) found in any of the 98-03-modified files.

### Human Verification Required

None outstanding. Per the supplied evidence, the real-browser re-verification for STAT-17's gap
closure was already performed by a Chrome-capable orchestrator session against the seeded
`futbold_demo` stack (:5174 → :8081) on 2026-09-19, with two caveats carried forward verbatim:

1. This was a **reproduction, not a native 390px viewport render** — Chrome clamped the window to a
   500px minimum, pinning the grid to its 168px minimum track and producing the same 142px container
   and the same code path the plan's derivation targets, but not a literal 390px viewport render.
2. `7.5px` was absent from the observed desktop font-size set (expected `{7, 7.5, 8.5}`) at 1280px —
   dataset-dependent (no dot in the measured slice falls in that band), not a regression; the
   observed set is a strict subset of the expected one.

Both are recorded as evidence, not treated as open items — the operator has already reviewed and
approved this human-check step, and this verification independently corroborates the underlying
source and mechanism it depends on. ROST-10's real-browser check was likewise already performed and
approved in the initial verification pass and is unaffected by this round's changes.

### Gaps Summary

**None.** The one gap the prior verification pass found — STAT-17's 390px legibility regression,
traced to a dead-code label floor — is closed. The dot base rose from 12 to 17cqw (span 15→10cqw,
holding the max at the unchanged 27cqw), which raises the smallest reachable label from a
never-actually-floored 3.6cqw to a real 5.1cqw, clearing the 7px bar at the narrowest structurally
reachable 142px pitch container (measured 7.23-7.24px, both by arithmetic and by independent
real-browser re-verification). The true minimum is now pinned by a unit test that fails if the base
is tuned back down, closing the exact class of silent regression WR-03 identified. The gap-closure
round additionally folded in the two code-review warnings the operator attached to the round
(WR-01 cache staleness, WR-02 missing drift guard), both now closed and independently re-tested.
CARD-20 and ROST-10 remain independently and provably complete, regression-checked against the
gap-closure diff to confirm neither surface was touched. One new, narrower finding surfaced by this
round's own code review (squad-removal case not invalidated) is a deliberate, documented, calibration-
consistent named residual, not a phase blocker.

---

_Verified: 2026-09-19_
_Verifier: Claude (gsd-verifier)_
