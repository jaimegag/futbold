---
phase: 98-player-card-mobile-polish
verified: 2026-09-19T04:00:00Z
status: gaps_found
score: 14/17 must-haves verified
covered_files: [".planning/REQUIREMENTS.md", ".planning/ROADMAP.md", ".planning/phases/98-player-card-mobile-polish/98-01-PLAN.md", ".planning/phases/98-player-card-mobile-polish/98-01-SUMMARY.md", ".planning/phases/98-player-card-mobile-polish/98-02-PLAN.md", ".planning/phases/98-player-card-mobile-polish/98-02-SUMMARY.md", ".planning/phases/98-player-card-mobile-polish/98-CONTEXT.md", ".planning/phases/98-player-card-mobile-polish/98-REVIEW.md", ".planning/phases/98-player-card-mobile-polish/98-UI-SPEC.md", "backend/src/main/java/com/futbold/playerview/PlayerViewController.java", "backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java", "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java", "frontend/src/api/playerView.ts", "frontend/src/features/player-detail/PlayerTradingCard.test.tsx", "frontend/src/features/player-detail/PlayerTradingCard.tsx", "frontend/src/features/roster/PlayerTable.test.tsx", "frontend/src/features/roster/columns.tsx", "frontend/src/features/stats/PositionBreakdownTable.test.tsx", "frontend/src/features/stats/PositionBreakdownTable.tsx", "frontend/src/lib/queryKeys.ts"]
covered_digest: "v1:sha256:fcbefc80eef1b8cff303cf0c739e6858e8fbe60c7225046681fc15b1c120f160"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "At 360px and 390px every pitch dot renders with its position code legible, including the smallest dot on the card (STAT-17)"
    status: failed
    reason: "Real-browser measurement (390px, two-column grid, 144px pitch card) shows the smallest position-code label floors at 5.11px — a regression from the pre-phase desktop formula's ~7px at the equivalent dot. Root cause confirmed in source: PositionBreakdownTable.tsx's Math.max(3.4, dotSizeCqw * 0.3) label floor is dead code (98-REVIEW.md WR-03) — dotSizeCqw is bounded to [12,27] by construction, so dotSizeCqw*0.3 is always in [3.6,8.1], strictly above the stated 3.4 floor, meaning the intended safety net never binds and the true minimum is set only by the unexamined 12cqw dot base."
    artifacts:
      - path: "frontend/src/features/stats/PositionBreakdownTable.tsx"
        issue: "labelSizeCqw = Math.max(3.4, dotSizeCqw * 0.3) at lines ~187-188 can never return 3.4 for any reachable input; the smallest reachable label (3.6cqw off a 144px card) renders at ~5.11px, below the pre-phase 7px floor this phase set out to protect"
    missing:
      - "Raise the dotSizeCqw base (or relabel the ratio) so the smallest reachable label stays legible at the narrowest real pitch-card width (144px at the 390px two-column breakpoint), not only at 360px's wider one-column card"
      - "Add a unit test pinning the true minimum label size in cqw/px terms, per 98-REVIEW.md WR-03's suggested fix, so a future constant tune cannot silently regress this again"
      - "DONE 2026-09-19, no work remains here: the LCM/RCM clause was verified in a real browser against a seeded throwaway futbold_demo. Both codes render at their [32,31]/[68,31] coordinates, correctly labelled and never dropped, with container-invariant sizing (LCM 13.5%/13.4%, RCM 12.2%/12.1% of pitch width across the two widths). Legible at 360px (labels 11.96px / 10.86px); NOT legible at 390px (5.78px / 5.25px), where a 4-minute RCM is the smallest dot on the card. Do NOT plan seeding or a separate LCM/RCM task: fixing the 390px label floor in the item above fixes LCM/RCM along with every other position code, because they share one formula."
      - "Fold in 98-REVIEW.md WR-01 (viewTournamentsManager query key is never invalidated by useUpdateSquad, so a manager can see a stale By-Tournament list for up to 60s after adding a player to a squad) and WR-02 (no queryKeys.test.ts drift-guard pin for viewTournamentsManager's key shape) — both confirmed still present in source, folded into this gap plan per 2026-09-19 operator decision. CARD-20 itself stays Complete: these are cache-staleness/test-coverage defects, not a wrong tournament list."
---

# Phase 98: Player Card & Mobile Polish Verification Report

**Phase Goal:** The trading card's tournament filter only ever offers tournaments the player
actually played in, and two known phone-layout rough edges — the pitch diagram and the roster
table's Actions header — read correctly on a real phone.
**Verified:** 2026-09-19
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Roadmap Success Criteria (headline)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | CARD-20 — By Tournament filter is player-scoped for both auth modes, pinned by one dual-mode test | ✓ VERIFIED | `PlayerViewControllerIT#getManagerTournaments_matchesTokenRouteExactly` (backend id-list equality); `PlayerTradingCard.test.tsx` AUTH-06 describe covers both token and manager arms |
| 2 | STAT-17 — pitch dots large/legible at 360px and 390px incl. LCM/RCM, real browser | ✗ FAILED | Real-browser measurement: 390px smallest label = 5.11px, below the pre-phase 7px baseline; dead-code floor (WR-03) confirmed in source; LCM/RCM clause since verified against seeded `futbold_demo` — both render correctly at both widths, legible at 360px, not at 390px (5.25px smallest label) |
| 3 | ROST-10 (amended to ≥768px) — Actions header aligned above buttons, real browser | ✓ VERIFIED | Real-browser measurement at 900px: header right edge 861px = rightmost button edge 861px (delta 0px); alignment element confirmed to be a `div.text-right` wrapper inside the `th`, not the header cell itself |

### Detailed Must-Have Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Manager viewing a player's card, By Tournament, sees only tournaments with a `match_squads` row for that player | ✓ VERIFIED | `PlayerViewController.getManagerTournaments` delegates to `tournamentService.findByPlayerId`; `PlayerViewControllerIT#getManagerTournaments_returnsOnlyPlayerScopedTournaments` seeds 2 tournaments, asserts only the played-in one is returned |
| 2 | Token viewer and session manager of the SAME player receive an identical tournament option set (D-98-02) | ✓ VERIFIED | `PlayerViewControllerIT#getManagerTournaments_matchesTokenRouteExactly` asserts the two id lists are equal for the same seeded player |
| 3 | Zero played-in tournaments renders no By-Tournament dropdown, stats read em-dash, export disabled, in manager mode exactly as token mode | ✓ VERIFIED | D-98-04: no code change to the empty-state path; pre-existing `PlayerTradingCard.test.tsx` empty-selection export test passes unmodified |
| 4 | In-flight tournaments query renders no spinner/skeleton | ✓ VERIFIED | Component diff shows no new loading UI added (grep for spinner/skeleton additions: none); `tournaments.length > 0` guard unchanged |
| 5 | A failed `/view/tournaments` request degrades to the same empty state, no new copy string | ✓ VERIFIED (judgment) | No new error-copy strings introduced in the diff; failure path reuses the existing `tournaments` array default, same as before |
| 6 | Unauthenticated GET to `/api/players/{playerId}/view/tournaments` is rejected 401 | ✓ VERIFIED | `ViewerAuthorizationTest#unauthenticatedGetManagerTournaments_returns401` — re-ran independently: `mvn -B test -Dtest=ViewerAuthorizationTest` → 15/15 passed |
| 7 | Manager default tournament selection is the first row of `createdAt DESC` ordering (D-98-05) | ✓ VERIFIED | `findByPlayerSquadMembership`'s `ORDER BY t.createdAt DESC` is reused verbatim (`grep -c 'findByPlayerSquadMembership' TournamentRepository.java` = 1); seeding effect in `PlayerTradingCard.tsx` untouched |
| 8 | At 360px and 390px every pitch dot renders with its position code legible, including the smallest dot | ✗ FAILED | Real-browser measurement at 390px: smallest label = 5.11px (vs. pre-phase 7px at the equivalent desktop dot) — a regression, not an improvement, at one of the two named widths |
| 9 | At 360px and 390px the dots read as large relative to the pitch, 360px visibly growing most | ✓ VERIFIED | Real-browser measurement: dots hold 11.8–26.8% of pitch-card width at both widths, vs. the ~14% collapse pre-phase; matches `dotSizeCqw = 12 + (pct/denom)*15` |
| 10 | At 1280px the pitch renders pixel-identically to pre-phase (D-98-08) | ✓ VERIFIED | Source: `21 + (entry.pct / denom) * 26` and `size >= 34` present verbatim; real-browser measurement at 1280px: dot diameters 21/21/21/28.1/36.8/45.4/47px, label fonts 7/7.5/8.5px — phone branch confirmed off |
| 11 | At exactly 640px the desktop fixed-px formula applies, never blended/interpolated | ✓ VERIFIED | Gate is `window.matchMedia('(max-width: 639.98px)')` — 640px does not match, so `isPhone` is false and the desktop arm of every ternary applies |
| 12 | The pitch value label can never outgrow its own dot (both scale from the same dot size) | ✓ VERIFIED | `valueSizeCqw = dotSizeCqw * 0.26` on the phone branch, `fontSize - 1` (derived from `size`) on desktop — both are strict fractions of the dot's own size variable |
| 13 | LCM/RCM dots (Phase 96) render at [32,31]/[68,31] and stay legible at both phone widths | ✗ FAILED | Verified 2026-09-19 in a real browser against seeded `futbold_demo`. The render half PASSES: both dots appear at `[32,31]`/`[68,31]`, correctly labelled, never dropped, sizing container-invariant. The "stay legible at both phone widths" half FAILS at 390px — `LCM` label 5.78px, `RCM` 5.25px (at 360px: 11.96px / 10.86px, legible). Same mechanism as truth 8; folded into the single STAT-17 gap, not a second one |
| 14 (backstop) | Smallest reachable pitch dot floors at 12cqw diameter with a 3.4cqw label, so a code is never lost | ✗ FAILED | Contradicted by source and measurement: `Math.max(3.4, dotSizeCqw * 0.3)` never returns 3.4 for any reachable input (dotSizeCqw ∈ [12,27] ⟹ ×0.3 ∈ [3.6,8.1]) — dead code per 98-REVIEW.md WR-03; the real floor (3.6cqw off a 144px card) renders at 5.11px, which is the STAT-17 regression, not a protection against it |
| 15 | Roster Actions column header sits visually above the row's action buttons (amended to ≥768px) | ✓ VERIFIED | Real-browser measurement at 900px: header right edge 861px, rightmost button edge 861px, delta 0px |
| 16 | The element carrying the header's right-alignment is a wrapper inside the header cell, not the bare header cell | ✓ VERIFIED | `columns.tsx:82` — `header: () => <div className="text-right">Actions</div>`; `PlayerTable.test.tsx` asserts `.text-right` is on a child of the header cell and NOT on the header cell's own classList |
| 17 | With `canWrite` false, the roster actions column and its header are not rendered at all | ✓ VERIFIED | `PlayerTable.test.tsx#'still hides the actions column and its header entirely when canWrite is false'` passes; column is conditionally pushed only when `canWrite` |

**Score:** 14/17 truths verified (0 uncertain — the 2026-09-19 real-browser LCM/RCM check resolved truth 13; 3 failed — truths 8, 13 and 14 — all the same mechanism, all under the single STAT-17 gap below. The headline score is unchanged: truth 13 moved from uncertain to failed, not from verified to failed.)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../PlayerViewController.java` | `GET /api/players/{playerId}/view/tournaments` manager mirror | ✓ VERIFIED | Present, calls `getPlayerById` (404 guard) then `tournamentService.findByPlayerId`, zero new service code |
| `backend/.../PlayerViewControllerIT.java` | Data-contract IT proving manager/token convergence | ✓ VERIFIED | `getManagerTournaments_returnsOnlyPlayerScopedTournaments`, `getManagerTournaments_matchesTokenRouteExactly` both present and pass |
| `backend/.../ViewerAuthorizationTest.java` | Unauthenticated-401 assertion against real SecurityConfig | ✓ VERIFIED | `unauthenticatedGetManagerTournaments_returns401` present, passes (independently re-run: 15/15) |
| `frontend/src/api/playerView.ts` | `getManagerTournaments` client function | ✓ VERIFIED | Present, fetches `api/players/{id}/view/tournaments` with `credentials: 'include'` |
| `frontend/src/lib/queryKeys.ts` | `viewTournamentsManager` player-scoped key | ✓ VERIFIED | Present, distinct array shape `['player-view', 'tournaments-manager', playerId]`; **no drift-guard test** in `queryKeys.test.ts` (WR-02, folded into gap) |
| `frontend/.../PlayerTradingCard.tsx` | Manager arm converged on new endpoint | ✓ VERIFIED | Line 158-159, ternary calls `getManagerTournaments(playerId)`; `tournamentsApi` import removed (0 occurrences) |
| `frontend/.../PlayerTradingCard.test.tsx` | Dual-auth-mode option-set pin | ✓ VERIFIED | AUTH-06 describe covers both modes; 17/17 tests pass |
| `frontend/.../PositionBreakdownTable.tsx` | Phone-gated cqw sizing, viewport-gated | ⚠️ STUB-ADJACENT (dead code) | Mechanism present and wired, but the label-size floor is dead code (WR-03) and the shipped constants produce a legibility regression at 390px |
| `frontend/.../PositionBreakdownTable.test.tsx` | Mechanism assertions for phone branch | ✓ VERIFIED | 11/11 tests pass; asserts unit (cqw/px), label presence, value threshold — mechanism only, cannot see real pixel legibility (by design, jsdom) |
| `frontend/.../columns.tsx` | Right-aligned actions header render function | ✓ VERIFIED | `header: () => <div className="text-right">Actions</div>` |
| `frontend/.../PlayerTable.test.tsx` | Negative assertion (wrapper, not header cell) | ✓ VERIFIED | 13/13 tests pass, including the new alignment-wrapper and canWrite-false tests |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PlayerTradingCard.tsx` | `playerView.ts` | `getManagerTournaments(playerId)` in manager query arm | ✓ WIRED | Confirmed at line 159 |
| `playerView.ts` | `PlayerViewController.java` | fetch `/api/players/{playerId}/view/tournaments`, `credentials: include` | ✓ WIRED | Confirmed; route registered under the correct plural `/api/players/**` prefix (security-load-bearing, per T-98-01) |
| `PlayerViewController.java` | `TournamentService.java` | `tournamentService.findByPlayerId` | ✓ WIRED | Confirmed, no new service code (`grep -c findByPlayerId` = 1) |
| `PositionBreakdownTable.tsx` pitch box | cqw units | `container-type: inline-size` | ✓ WIRED | Confirmed at the pitch box div (`[container-type:inline-size]` Tailwind arbitrary property) |
| `columns.tsx` header | `PlayerRowActions.tsx` buttons | `text-right` meets `justify-end` across equal 8px padding | ✓ WIRED (real-browser confirmed) | 900px measurement: 0px delta between edges |
| `useUpdateSquad` mutation | `viewTournamentsManager` query key | invalidation on squad change | ✗ NOT WIRED | Confirmed absent — `useMatchMutations.ts`'s `useUpdateSquad.onSuccess` only invalidates `queryKeys.matches.squad(matchId)`; `viewTournamentsManager` appears nowhere as an `invalidateQueries` target (WR-01, folded into gap plan, does not block CARD-20 completion per 2026-09-19 operator decision) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `PlayerTradingCard.tsx` manager tournaments arm | `tournaments` | `getManagerTournaments(playerId)` → real HTTP → `findByPlayerId` → `findByPlayerSquadMembership` JPQL → Postgres | Yes | ✓ FLOWING |
| `PositionBreakdownTable.tsx` pitch dots | `dotSizeCqw`/`size` | Derived from `entry.pct` computed from real `player.positionMinutes` props, not a static literal | Yes | ✓ FLOWING (sizing is real; legibility of the resulting rendered size is where the gap lives, not data-flow) |
| `columns.tsx` Actions header | static label `"Actions"` | Static string, as before — not a data-flow concern | N/A | N/A |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `ViewerAuthorizationTest` anonymous-401 assertion | `cd backend && mvn -B test -Dtest=ViewerAuthorizationTest` | 15/15 passed, BUILD SUCCESS | ✓ PASS |
| Frontend targeted suite (roster, stats, trading-card, query-key tests) | `npx vitest run src/features/roster/PlayerTable.test.tsx src/features/stats/PositionBreakdownTable.test.tsx src/features/player-detail/PlayerTradingCard.test.tsx src/lib/queryKeys.test.ts --no-file-parallelism` | 4 files, 69 tests passed | ✓ PASS |
| Lint | `npx eslint .` | Clean, no output | ✓ PASS |
| Debt-marker scan (TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER) across all 11 phase-modified files | `grep -n -E "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER..."` per file | No matches in any file | ✓ PASS |
| `getManagerTournaments`/`viewTournamentsManager` wiring | `grep -c` per acceptance criteria in 98-01-PLAN.md | All grep counts match plan's specified expectations | ✓ PASS |

Full `mvn -B verify` (all 7 Testcontainers ITs) and the full frontend gate (`lint && test && build`) were run for real by the orchestrator session directly preceding this verification (per the supplied evidence) and are treated as established rather than re-run in full here, given the cost of a second full Testcontainers pass; the targeted re-runs above independently corroborate the specific CARD-20/ROST-10/STAT-17-mechanism claims.

### Probe Execution

No probes declared or discovered for this phase (`scripts/*/tests/probe-*.sh` — none found; no probe references in PLAN/SUMMARY). Skipped.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| CARD-20 | 98-01-PLAN.md | By Tournament filter player-scoped for both auth modes, pinned by one dual-mode test | ✓ SATISFIED | Backend IT convergence test, frontend AUTH-06 dual-mode test, 401 guard — all pass. REQUIREMENTS.md already marks Complete; verification confirms it independently. WR-01/WR-02 are real but non-blocking cache-staleness/test-coverage defects, correctly not treated as invalidating the requirement text (correct list contents, both auth modes, pinned by a test). |
| STAT-17 | 98-02-PLAN.md | Phone pitch diagram dots large/legible at 360px/390px, real browser | ✗ BLOCKED | Real-browser evidence shows a legibility regression at 390px (5.11px label vs. pre-phase 7px), traced to dead-code label floor (WR-03). REQUIREMENTS.md already marks "In Progress" — verification confirms this is correctly not Complete and the specific reason. |
| ROST-10 | 98-02-PLAN.md | Roster Actions header aligned over buttons, real browser | ✓ SATISFIED | Real-browser evidence at 900px shows 0px alignment delta; ROADMAP criterion 3 amended in-repo to ≥768px with reasoning recorded; REQUIREMENTS.md already marks Complete. |

No orphaned requirements: REQUIREMENTS.md's Traceability table maps exactly CARD-20, STAT-17, ROST-10 to Phase 98, and all three appear in the two plans' `requirements:` frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | ~188 | Dead-code defensive floor (`Math.max(3.4, dotSizeCqw * 0.3)` can never bind) | ⚠️ Warning | Root cause of the STAT-17 gap; reads as a legibility guarantee that provides none (98-REVIEW.md WR-03) |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` / `frontend/src/features/match/useMatchMutations.ts` | n/a (absence) | Missing cache invalidation for a newly squad-scoped query key | ⚠️ Warning | `viewTournamentsManager` can serve a stale By-Tournament list for up to 60s after a squad change (98-REVIEW.md WR-01) — confirmed still present at verification time |
| `frontend/src/lib/queryKeys.ts` / `frontend/src/lib/queryKeys.test.ts` | n/a (absence) | New drift-sensitive key added with no pinned shape test | ⚠️ Warning | `viewTournamentsManager` has no equivalent to `viewTournaments`'s pinned shape test (98-REVIEW.md WR-02) — confirmed still absent at verification time |

No 🛑 Blocker-class debt markers (TBD/FIXME/XXX) found in any of the 11 phase-modified files — all three findings above were already surfaced in `98-REVIEW.md` and are Warning-severity, not automatic blockers on their own; STAT-17's WR-03 is promoted to a blocking gap here because it is the direct, confirmed mechanism behind a FAILED must-have truth (real-browser legibility regression), not merely a code-quality nit.

### Human Verification Required

None outstanding as a *blocking* item for this report — both of the phase's real-browser checks (STAT-17 dot legibility, ROST-10 header alignment) were already performed by a Chrome-capable orchestrator session per the supplied evidence, and this verification independently corroborates the underlying source/mechanism for both. The LCM/RCM legibility clause was **completed on 2026-09-19** against a seeded throwaway `futbold_demo` database, after the operator signed in to the demo stack: both codes render and are labelled at both phone widths, legible at 360px and not at 390px. That is the same regression already recorded against truths 8 and 14, so it adds evidence to the existing STAT-17 gap rather than opening a new one. **No human verification remains outstanding for this phase.**

### Gaps Summary

**One gap, one requirement: STAT-17.** The container-relative (`cqw`) rewrite genuinely fixes the *relative*-sizing problem it targeted (dots now hold 11.8–26.8% of the pitch card at both 360px and 390px, versus the ~14% collapse pre-phase), and the desktop path is provably byte-unchanged (D-98-08 holds). But at 390px the pitch's fluid grid takes two columns, shrinking the pitch card to 144px, and the smallest dot's position-code label floors at 5.11px — worse than the ~7px it replaced. The plan's own backstop assumption ("floors at 12cqw diameter with a 3.4cqw label") does not hold: the `Math.max(3.4, ...)` floor is dead code, confirmed by direct inspection of the bounded `dotSizeCqw` range, and independently flagged in code review (WR-03). CARD-20 and ROST-10 are both genuinely and independently complete — the operator's 2026-09-19 decisions (open a gap plan for STAT-17; fold WR-01/WR-02/WR-03 into it; keep ROST-10's amended ≥768px criterion; keep CARD-20 Complete despite WR-01) are all consistent with what the codebase actually shows, and are reflected in the structured `gaps:` entry above rather than re-litigated.

---

_Verified: 2026-09-19_
_Verifier: Claude (gsd-verifier)_
